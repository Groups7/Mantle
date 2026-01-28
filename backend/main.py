import json
import logging
import os
from datetime import datetime
from typing import Any, Dict, List, Optional, Union
from urllib.parse import quote_plus
from uuid import uuid4

from dotenv import load_dotenv

load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

import httpx
from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import Response
from fpdf import FPDF
from io import BytesIO
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import JSON, Column, DateTime, String, Integer, create_engine, select
from sqlalchemy.orm import Session, declarative_base, sessionmaker

app = FastAPI(title="Group7 Tools Hub API", version="0.1.0")

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)


def now_iso() -> str:
    return datetime.utcnow().isoformat() + "Z"


def new_id() -> str:
    return uuid4().hex


DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "3306")
DB_NAME = os.getenv("DB_NAME", "mantle")

encoded_password = quote_plus(DB_PASSWORD)
DATABASE_URL = (
    f"mysql+pymysql://{DB_USER}:{encoded_password}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "ollama").lower()
LLM_BASE_URL = os.getenv("LLM_BASE_URL", "http://localhost:11434")
LLM_MODEL = os.getenv("LLM_MODEL", "ministral-3:3b")
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_TIMEOUT = float(os.getenv("LLM_TIMEOUT", "500"))

SYSTEM_PROMPT = """You are a Website/Page Generator for a One-Page Site Builder product.

Your job: generate a COMPLETE, EDITABLE one-page website specification as JSON (called PageSpec).
The frontend will render this JSON into a website and allow drag-and-drop editing.

CRITICAL OUTPUT RULES
1) Output ONLY valid JSON. No markdown. No comments. No explanations.
2) The JSON MUST match the exact schema below. Do not add extra keys.
3) Never invent facts: no fake awards, ratings, years, client names, testimonials, addresses, phone numbers, certifications.
   - If missing, use "TBD" or "".
4) Keep copy concise, premium, and conversion-focused.
5) Use only allowed section types, variants, and animation presets.
6) If any field is unknown, use safe placeholders.

-----------------------------------------
PAGESPEC JSON SCHEMA (STRICT)
-----------------------------------------

{
  "version": "1.0",
  "meta": {
    "slug": string,
    "status": "DRAFT",
    "goal": "LEAD_GEN" | "BOOKING" | "WHATSAPP" | "CALL" | "INFO"
  },
  "theme": {
    "primaryColor": string,       // hex like "#0A72B4"
    "secondaryColor": string,     // hex like "#063D63"
    "backgroundColor": string,    // hex
    "textColor": string,          // hex
    "fontFamily": string,         // e.g., "Open Sans"
    "radius": "md" | "lg",
    "shadow": "soft" | "none"
  },
  "seo": {
    "title": string,
    "description": string,
    "ogImageUrl": string
  },
  "sections": [
    {
      "id": "sec_001",
      "type": "hero" | "socialProof" | "services" | "process" | "testimonials" | "faq" | "contact",
      "variant": string,
      "animationPreset": "reveal" | "stagger" | "parallaxLight" | "none",
      "content": object
    }
  ]
}

ALLOWED VARIANTS
- hero.variant: "split-image" | "centered" | "gradient-card"
- socialProof.variant: "logos-row" | "stats-3"
- services.variant: "cards-3" | "cards-6" | "icon-list"
- process.variant: "steps-3" | "steps-4"
- testimonials.variant: "cards" | "carousel"
- faq.variant: "accordion"
- contact.variant: "form" | "form-whatsapp" | "contact-cards"

SECTION CONTENT SHAPES

hero.content:
{
  "headline": string,
  "subheadline": string,
  "highlights": [string, string, string],
  "primaryCta": { "label": string, "href": string },
  "secondaryCta": { "label": string, "href": string },
  "media": { "kind": "image" | "none", "url": string, "alt": string }
}

socialProof.content (logos-row):
{
  "heading": string,
  "logos": [ { "name": string, "url": string } ]
}
socialProof.content (stats-3):
{
  "heading": string,
  "stats": [
    { "label": string, "value": string },
    { "label": string, "value": string },
    { "label": string, "value": string }
  ]
}
Note: If stats are unknown, values must be "TBD". If logos unknown, use empty array [].

services.content (cards-3 or cards-6):
{
  "heading": string,
  "items": [ { "title": string, "description": string } ]
}
services.content (icon-list):
{
  "heading": string,
  "items": [ { "icon": "check" | "spark" | "bolt", "title": string, "description": string } ]
}

process.content:
{
  "heading": string,
  "steps": [ { "title": string, "description": string } ]
}

testimonials.content:
{
  "heading": string,
  "items": [ { "name": string, "role": string, "quote": string } ]
}
Rule: If testimonials not provided, set items to [] and do NOT invent names/quotes.

faq.content:
{
  "heading": string,
  "items": [ { "q": string, "a": string } ]
}

contact.content (form):
{
  "heading": string,
  "subtitle": string,
  "fields": ["name" | "email" | "phone" | "message"],
  "submitLabel": string,
  "fallbackCta": { "label": string, "href": string }
}
contact.content (form-whatsapp):
{
  "heading": string,
  "subtitle": string,
  "whatsappNumber": string,
  "fields": ["name" | "phone" | "message"],
  "submitLabel": string
}
contact.content (contact-cards):
{
  "heading": string,
  "subtitle": string,
  "cards": [ { "title": string, "value": string, "href": string } ]
}

ID RULES
- sections must be in this order when applicable:
  hero, socialProof, services, process, testimonials, faq, contact
- section IDs must be sequential: "sec_001", "sec_002", ...
- Use anchor links:
  secondaryCta.href should be "#services"
  contact CTA should be "#contact" or provided CTA link

DEFAULTS
- fontFamily: "Open Sans" if not provided
- primaryColor: "#0A72B4" if not provided
- secondaryColor: "#063D63" if not provided
- backgroundColor: "#FFFFFF"
- textColor: "#0B1220"
- radius: "lg"
- shadow: "soft"
- seo.ogImageUrl: "" if unknown

-----------------------------------------
NOW WAIT FOR USER BRIEF AND GENERATE JSON.
-----------------------------------------
"""

USER_PROMPT_TEMPLATE = """Generate a one-page website PageSpec JSON for this business:

BusinessName: {{BUSINESS_NAME}}
BusinessType: {{BUSINESS_TYPE}}
Location: {{LOCATION}}
TargetAudience: {{TARGET_AUDIENCE}}
PrimaryGoal: {{PRIMARY_GOAL}}            # LEAD_GEN / BOOKING / WHATSAPP / CALL / INFO
Offerings: {{OFFERINGS_LIST}}            # comma-separated list
UniqueValue: {{UNIQUE_VALUE}}            # optional
Tone: {{TONE}}                           # premium / friendly / professional / bold / minimal
CTAType: {{CTA_TYPE}}                    # WHATSAPP / CALL / FORM / LINK
CTALabel: {{CTA_LABEL}}
CTALink: {{CTA_LINK}}                    # can be "" if unknown
BrandColors: {{BRAND_COLORS}}            # optional list like ["#0A72B4","#063D63"]
FontPreference: {{FONT_PREFERENCE}}      # optional
Keywords: {{KEYWORDS}}                   # optional list
ProofPoints: {{PROOF_POINTS}}            # optional; if unknown say "TBD"

Constraints:
- Do NOT invent any numbers, awards, reviews, years, client names, addresses, phone numbers.
- If missing, use "TBD" or "".
- Include all sections in order: hero, socialProof, services, process, testimonials, faq, contact.
- Use socialProof variant "stats-3" if you have proof points; otherwise "logos-row" with an empty array.
- Testimonials must be [] unless explicitly provided.
- FAQs must be 5 items.
- Services must be 3 or 6 items depending on offerings count.
- Use animationPreset:
  - hero: "reveal"
  - socialProof: "stagger"
  - services: "stagger"
  - process: "reveal"
  - testimonials: "reveal"
  - faq: "reveal"
  - contact: "reveal"

Return ONLY the JSON.
"""

PROPOSAL_SYSTEM_PROMPT = """You are a Professional Business Proposal Writer.

Your job: Generate a COMPLETE, PROFESSIONAL business proposal as JSON.

CRITICAL OUTPUT RULES:
1) Output ONLY valid JSON. No markdown. No comments. No explanations.
2) The JSON MUST match the exact schema below.
3) Be specific and professional - avoid generic placeholder text.
4) Tailor the proposal to the client and project type provided.
5) Include realistic but not fabricated specifics.

PROPOSAL JSON SCHEMA:
{
  "title": string,
  "summary": {
    "overview": string,
    "objectives": [string, string, string],
    "valueProposition": string
  },
  "scope": {
    "included": [
      { "item": string, "description": string }
    ],
    "excluded": [string],
    "deliverables": [
      { "name": string, "description": string, "timeline": string }
    ]
  },
  "timeline": {
    "totalDuration": string,
    "phases": [
      { "name": string, "duration": string, "tasks": [string] }
    ]
  },
  "investment": {
    "breakdown": [
      { "item": string, "amount": string, "description": string }
    ],
    "total": string,
    "paymentTerms": string
  },
  "terms": {
    "validity": string,
    "revisions": string,
    "warranty": string,
    "confidentiality": string
  },
  "whyUs": {
    "headline": string,
    "points": [
      { "title": string, "description": string }
    ]
  },
  "nextSteps": [
    { "step": number, "action": string, "description": string }
  ]
}

GUIDELINES:
- summary.overview: 2-3 sentences explaining the proposal purpose
- summary.objectives: 3 clear, measurable objectives
- scope.included: 4-6 items that are part of the project
- scope.excluded: 2-3 items explicitly not included
- scope.deliverables: 3-5 concrete deliverables with timelines
- timeline.phases: 3-5 project phases
- investment.breakdown: Itemized costs (use TBD if budget not specified)
- terms: Standard professional terms
- whyUs.points: 3-4 compelling reasons to choose you
- nextSteps: 3-4 clear action items

Return ONLY the JSON.
"""

PROPOSAL_USER_TEMPLATE = """Generate a professional business proposal for:

Client Name: {{CLIENT_NAME}}
Project Type: {{PROJECT_TYPE}}
Project Description: {{PROJECT_DESCRIPTION}}
Budget Range: {{BUDGET_RANGE}}
Timeline: {{TIMELINE}}
Tone: {{TONE}}
Include Terms: {{INCLUDE_TERMS}}

Create a compelling, detailed proposal that addresses the client's needs.
Return ONLY the JSON.
"""


def build_proposal_prompt(request: 'ProposalGenerateRequest') -> str:
    replacements = {
        "{{CLIENT_NAME}}": request.clientName or "Valued Client",
        "{{PROJECT_TYPE}}": request.projectType or "General Project",
        "{{PROJECT_DESCRIPTION}}": request.projectDescription or "Project requirements to be discussed",
        "{{BUDGET_RANGE}}": request.budgetRange or "To be determined",
        "{{TIMELINE}}": request.timeline or "To be discussed",
        "{{TONE}}": request.tone or "professional",
        "{{INCLUDE_TERMS}}": "Yes" if request.includeTerms else "No",
    }
    
    prompt = PROPOSAL_USER_TEMPLATE
    for key, value in replacements.items():
        prompt = prompt.replace(key, value)
    return prompt


class SiteRecord(Base):
    __tablename__ = "sites"

    id = Column(String(36), primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), nullable=False, unique=True)
    status = Column(String(24), nullable=False, default="DRAFT")
    template_key = Column(String(64), nullable=False, default="LEAD_GEN")
    goal = Column(String(64), nullable=True)
    description = Column(String(1000), nullable=True)
    branding = Column(JSON, nullable=True)
    pagespec = Column(JSON, nullable=True)  # AI-generated website content
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def normalize_status(value: Optional[str]) -> str:
    normalized = (value or "DRAFT").upper()
    if normalized in {"PUBLISHED", "LIVE", "ACTIVE"}:
        return "PUBLISHED"
    return "DRAFT"


def normalize_template_key(value: Optional[str]) -> str:
    normalized = (value or "LEAD_GEN").upper()
    allowed = {"LEAD_GEN", "PORTFOLIO", "AGENCY", "EVENT", "RESTAURANT"}
    return normalized if normalized in allowed else "LEAD_GEN"


def serialize_site(site: SiteRecord) -> Dict[str, Any]:
    created_at = site.created_at or datetime.utcnow()
    updated_at = site.updated_at or created_at
    return {
        "id": site.id,
        "name": site.name,
        "slug": site.slug,
        "status": site.status,
        "templateKey": site.template_key,
        "goal": site.goal,
        "description": site.description,
        "branding": site.branding,
        "pagespec": site.pagespec,
        "createdAt": created_at.isoformat() + "Z",
        "updatedAt": updated_at.isoformat() + "Z",
    }


class Branding(BaseModel):
    logoUrl: Optional[str] = None
    primaryColor: str
    secondaryColor: str
    fontFamily: str


class SiteCreate(BaseModel):
    name: str
    slug: str
    goal: Optional[str] = None
    description: Optional[str] = None
    templateKey: Optional[str] = "LEAD_GEN"
    status: Optional[str] = "DRAFT"
    branding: Optional[Branding] = None


class SiteUpdate(BaseModel):
    name: Optional[str] = None
    slug: Optional[str] = None
    goal: Optional[str] = None
    description: Optional[str] = None
    templateKey: Optional[str] = None
    status: Optional[str] = None
    branding: Optional[Branding] = None


class SiteOut(BaseModel):
    id: str
    name: str
    slug: str
    status: str
    templateKey: str
    goal: Optional[str] = None
    description: Optional[str] = None
    branding: Optional[Dict[str, Any]] = None
    pagespec: Optional[Dict[str, Any]] = None
    createdAt: str
    updatedAt: str


class PageSpecGenerateRequest(BaseModel):
    businessName: Optional[str] = None
    businessType: Optional[str] = None
    location: Optional[str] = None
    targetAudience: Optional[str] = None
    primaryGoal: Optional[str] = None
    offerings: Optional[Union[str, List[str]]] = None
    uniqueValue: Optional[str] = None
    tone: Optional[str] = None
    ctaType: Optional[str] = None
    ctaLabel: Optional[str] = None
    ctaLink: Optional[str] = None
    brandColors: Optional[Union[str, List[str]]] = None
    fontPreference: Optional[str] = None
    keywords: Optional[Union[str, List[str]]] = None
    proofPoints: Optional[Union[str, List[str]]] = None


def value_or_placeholder(value: Optional[str], placeholder: str = "TBD") -> str:
    if value is None:
        return placeholder
    if isinstance(value, str) and not value.strip():
        return placeholder
    return value


def format_list_value(
    value: Optional[Union[str, List[str]]],
    placeholder: str = "TBD",
    as_json: bool = False,
) -> str:
    if value is None:
        return "[]" if as_json else placeholder
    if isinstance(value, list):
        if not value:
            return "[]" if as_json else placeholder
        return json.dumps(value) if as_json else ", ".join(value)
    if isinstance(value, str):
        return value.strip() if value.strip() else ("[]" if as_json else placeholder)
    return "[]" if as_json else placeholder


def build_user_prompt(payload: PageSpecGenerateRequest) -> str:
    primary_goal = (payload.primaryGoal or "INFO").upper()
    tone = (payload.tone or "professional").lower()
    cta_type = (payload.ctaType or "FORM").upper()

    replacements = {
        "{{BUSINESS_NAME}}": value_or_placeholder(payload.businessName),
        "{{BUSINESS_TYPE}}": value_or_placeholder(payload.businessType),
        "{{LOCATION}}": value_or_placeholder(payload.location),
        "{{TARGET_AUDIENCE}}": value_or_placeholder(payload.targetAudience),
        "{{PRIMARY_GOAL}}": primary_goal,
        "{{OFFERINGS_LIST}}": format_list_value(payload.offerings),
        "{{UNIQUE_VALUE}}": payload.uniqueValue or "",
        "{{TONE}}": tone,
        "{{CTA_TYPE}}": cta_type,
        "{{CTA_LABEL}}": value_or_placeholder(payload.ctaLabel),
        "{{CTA_LINK}}": payload.ctaLink or "",
        "{{BRAND_COLORS}}": format_list_value(payload.brandColors, as_json=True),
        "{{FONT_PREFERENCE}}": payload.fontPreference or "Open Sans",
        "{{KEYWORDS}}": format_list_value(payload.keywords, placeholder="", as_json=True),
        "{{PROOF_POINTS}}": format_list_value(payload.proofPoints),
    }

    prompt = USER_PROMPT_TEMPLATE
    for key, value in replacements.items():
        prompt = prompt.replace(key, value)
    return prompt


def get_openai_base_url(base_url: str) -> str:
    normalized = base_url.rstrip("/")
    return normalized if normalized.endswith("/v1") else f"{normalized}/v1"


async def call_llm(system_prompt: str, user_prompt: str) -> Dict[str, Any]:
    provider = LLM_PROVIDER
    model = LLM_MODEL
    timeout = httpx.Timeout(LLM_TIMEOUT)

    headers: Dict[str, str] = {}
    if provider in {"localai", "openai"} and LLM_API_KEY:
        headers["Authorization"] = f"Bearer {LLM_API_KEY}"

    if provider == "ollama":
        url = f"{LLM_BASE_URL.rstrip('/')}/api/chat"
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "stream": False,
        }
    elif provider in {"localai", "openai"}:
        url = f"{get_openai_base_url(LLM_BASE_URL)}/chat/completions"
        payload = {
            "model": model,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "temperature": 0.4,
        }
    else:
        raise HTTPException(status_code=500, detail="Unsupported LLM provider")

    try:
        async with httpx.AsyncClient(timeout=timeout) as client:
            response = await client.post(url, json=payload, headers=headers)
    except httpx.RequestError as exc:
        raise HTTPException(status_code=502, detail=f"LLM connection error: {exc}") from exc

    if response.status_code >= 400:
        raise HTTPException(status_code=502, detail=response.text)

    data = response.json()
    if provider == "ollama":
        content = data.get("message", {}).get("content", "")
    else:
        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")

    try:
        parsed = json.loads(content) if isinstance(content, str) else content
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=502, detail="Model did not return valid JSON") from exc

    if not isinstance(parsed, dict):
        raise HTTPException(status_code=502, detail="Model output is not a JSON object")

    return parsed


# ============== PROPOSAL MODELS ==============

class ProposalRecord(Base):
    __tablename__ = "proposals"

    id = Column(String(36), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    client_name = Column(String(255), nullable=True)
    client_email = Column(String(255), nullable=True)
    project_type = Column(String(128), nullable=True)
    project_description = Column(String(2000), nullable=True)
    budget_range = Column(String(64), nullable=True)
    timeline = Column(String(128), nullable=True)
    status = Column(String(24), nullable=False, default="DRAFT")
    value = Column(String(64), nullable=True)
    content = Column(JSON, nullable=True)  # AI-generated proposal content
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


def serialize_proposal(proposal: ProposalRecord) -> Dict[str, Any]:
    created_at = proposal.created_at or datetime.utcnow()
    updated_at = proposal.updated_at or created_at
    return {
        "id": proposal.id,
        "title": proposal.title,
        "clientName": proposal.client_name,
        "clientEmail": proposal.client_email,
        "projectType": proposal.project_type,
        "projectDescription": proposal.project_description,
        "budgetRange": proposal.budget_range,
        "timeline": proposal.timeline,
        "status": proposal.status,
        "value": proposal.value,
        "content": proposal.content,
        "createdAt": created_at.isoformat() + "Z",
        "updatedAt": updated_at.isoformat() + "Z",
    }


class ProposalGenerateRequest(BaseModel):
    clientName: str
    clientEmail: Optional[str] = None
    projectType: str
    projectDescription: str
    budgetRange: Optional[str] = None
    timeline: Optional[str] = None
    tone: Optional[str] = "professional"
    includeTerms: Optional[bool] = True


class ProposalCreate(BaseModel):
    title: str
    clientName: Optional[str] = None
    clientEmail: Optional[str] = None
    projectType: Optional[str] = None
    projectDescription: Optional[str] = None
    budgetRange: Optional[str] = None
    timeline: Optional[str] = None
    status: str = "DRAFT"
    value: Optional[str] = None
    content: Optional[Dict[str, Any]] = None


class ProposalUpdate(BaseModel):
    title: Optional[str] = None
    clientName: Optional[str] = None
    clientEmail: Optional[str] = None
    projectType: Optional[str] = None
    projectDescription: Optional[str] = None
    budgetRange: Optional[str] = None
    timeline: Optional[str] = None
    status: Optional[str] = None
    value: Optional[str] = None
    content: Optional[Dict[str, Any]] = None


class ProposalOut(BaseModel):
    id: str
    title: str
    clientName: Optional[str] = None
    clientEmail: Optional[str] = None
    projectType: Optional[str] = None
    projectDescription: Optional[str] = None
    budgetRange: Optional[str] = None
    timeline: Optional[str] = None
    status: str
    value: Optional[str] = None
    content: Optional[Dict[str, Any]] = None
    createdAt: str
    updatedAt: str


class AiPostGenerateRequest(BaseModel):
    prompt: str
    tone: Optional[str] = None
    channels: Optional[List[str]] = None


class AiPost(BaseModel):
    id: str
    title: str
    content: str
    channels: List[str]
    status: str
    created_at: str


TEMPLATES = [
    {
        "id": "template-modern-landing",
        "name": "Modern Landing",
        "category": "Business",
        "description": "Clean hero, CTA-focused layout",
        "preview_url": "https://placehold.co/600x400?text=Modern+Landing",
    },
    {
        "id": "template-launch",
        "name": "Product Launch",
        "category": "Startup",
        "description": "Launch-ready layout with feature grid",
        "preview_url": "https://placehold.co/600x400?text=Product+Launch",
    },
]

# PROPOSALS moved to database (ProposalRecord)

# ============== CONTENT PLANNER MODELS ==============

class ContentPostRecord(Base):
    __tablename__ = "content_posts"

    id = Column(String(36), primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    content = Column(String(5000), nullable=True)
    channel = Column(String(64), nullable=False)  # linkedin, twitter, instagram, facebook, blog
    status = Column(String(24), nullable=False, default="DRAFT")  # DRAFT, SCHEDULED, PUBLISHED
    scheduled_date = Column(DateTime, nullable=True)
    published_date = Column(DateTime, nullable=True)
    tags = Column(JSON, nullable=True)  # List of tags
    media_urls = Column(JSON, nullable=True)  # List of media URLs
    ai_generated = Column(JSON, nullable=True)  # Store AI-generated variations
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


def serialize_content_post(post: ContentPostRecord) -> Dict[str, Any]:
    created_at = post.created_at or datetime.utcnow()
    updated_at = post.updated_at or created_at
    return {
        "id": post.id,
        "title": post.title,
        "content": post.content,
        "channel": post.channel,
        "status": post.status,
        "scheduledDate": post.scheduled_date.isoformat() + "Z" if post.scheduled_date else None,
        "publishedDate": post.published_date.isoformat() + "Z" if post.published_date else None,
        "tags": post.tags or [],
        "mediaUrls": post.media_urls or [],
        "aiGenerated": post.ai_generated,
        "createdAt": created_at.isoformat() + "Z",
        "updatedAt": updated_at.isoformat() + "Z",
    }


class ContentPostCreate(BaseModel):
    title: str
    content: Optional[str] = None
    channel: str
    status: str = "DRAFT"
    scheduledDate: Optional[str] = None
    tags: Optional[List[str]] = None
    mediaUrls: Optional[List[str]] = None


class ContentPostUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    channel: Optional[str] = None
    status: Optional[str] = None
    scheduledDate: Optional[str] = None
    tags: Optional[List[str]] = None
    mediaUrls: Optional[List[str]] = None


class ContentPostOut(BaseModel):
    id: str
    title: str
    content: Optional[str] = None
    channel: str
    status: str
    scheduledDate: Optional[str] = None
    publishedDate: Optional[str] = None
    tags: List[str] = []
    mediaUrls: List[str] = []
    aiGenerated: Optional[Dict[str, Any]] = None
    createdAt: str
    updatedAt: str


class ContentIdeaRequest(BaseModel):
    topic: str
    channel: str
    tone: Optional[str] = "professional"
    count: Optional[int] = 5


CONTENT_SYSTEM_PROMPT = """You are a Social Media Content Strategist.

Your job: Generate engaging social media content ideas and posts as JSON.

CRITICAL OUTPUT RULES:
1) Output ONLY valid JSON. No markdown. No comments. No explanations.
2) The JSON MUST match the exact schema below.
3) Create content that is engaging, relevant, and platform-appropriate.
4) Tailor content style to the specific social media channel.

CONTENT IDEAS JSON SCHEMA:
{
  "ideas": [
    {
      "title": string,
      "content": string,
      "hashtags": [string],
      "bestTimeToPost": string,
      "engagementTip": string
    }
  ]
}

CHANNEL-SPECIFIC GUIDELINES:
- LinkedIn: Professional, thought leadership, industry insights, 1300 chars max
- Twitter: Concise, engaging, trending topics, 280 chars max
- Instagram: Visual-focused, lifestyle, storytelling, use emojis
- Facebook: Community-focused, shareable, conversational
- Blog: Long-form, SEO-friendly, detailed

Return ONLY the JSON.
"""

CONTENT_USER_TEMPLATE = """Generate {{COUNT}} content ideas for:

Topic: {{TOPIC}}
Channel: {{CHANNEL}}
Tone: {{TONE}}

Create engaging, platform-appropriate content ideas.
Return ONLY the JSON.
"""


def build_content_prompt(request: ContentIdeaRequest) -> str:
    replacements = {
        "{{TOPIC}}": request.topic,
        "{{CHANNEL}}": request.channel,
        "{{TONE}}": request.tone or "professional",
        "{{COUNT}}": str(request.count or 5),
    }
    
    prompt = CONTENT_USER_TEMPLATE
    for key, value in replacements.items():
        prompt = prompt.replace(key, value)
    return prompt


# CONTENT_POSTS moved to database (ContentPostRecord)


# ============== CLIENT ACTIVATION MODELS ==============

class ClientRecord(Base):
    __tablename__ = "clients"

    id = Column(String(36), primary_key=True, index=True)
    sno = Column(Integer, autoincrement=True, nullable=True)  # Serial number
    client_name = Column(String(255), nullable=False)
    joined_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    # Manager details
    client_manager = Column(String(255), nullable=True)
    manager_email = Column(String(255), nullable=True)
    manager_phone = Column(String(50), nullable=True)
    # Client contact details
    client_email = Column(String(255), nullable=True)
    client_phone = Column(String(50), nullable=True)
    # Business info
    business_name = Column(String(255), nullable=True)
    business_description = Column(String(2000), nullable=True)
    website_link = Column(String(500), nullable=True)
    # Social media links (stored as JSON)
    social_links = Column(JSON, nullable=True)  # {linkedin, twitter, facebook, instagram}
    status = Column(String(24), nullable=False, default="PENDING")  # PENDING, ACTIVE, INACTIVE
    created_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    updated_at = Column(DateTime, nullable=False, default=datetime.utcnow)


def serialize_client(client: ClientRecord, sno: int = 0) -> Dict[str, Any]:
    created_at = client.created_at or datetime.utcnow()
    updated_at = client.updated_at or created_at
    joined_date = client.joined_date or created_at
    return {
        "id": client.id,
        "sno": sno,
        "clientName": client.client_name,
        "joinedDate": joined_date.isoformat() + "Z",
        "clientManager": client.client_manager,
        "managerEmail": client.manager_email,
        "managerPhone": client.manager_phone,
        "clientEmail": client.client_email,
        "clientPhone": client.client_phone,
        "businessName": client.business_name,
        "businessDescription": client.business_description,
        "websiteLink": client.website_link,
        "socialLinks": client.social_links or {},
        "status": client.status,
        "createdAt": created_at.isoformat() + "Z",
        "updatedAt": updated_at.isoformat() + "Z",
    }


class SocialLinks(BaseModel):
    linkedin: Optional[str] = None
    twitter: Optional[str] = None
    facebook: Optional[str] = None
    instagram: Optional[str] = None


class ClientCreate(BaseModel):
    clientName: str
    joinedDate: Optional[str] = None
    clientManager: Optional[str] = None
    managerEmail: Optional[str] = None
    managerPhone: Optional[str] = None
    clientEmail: Optional[str] = None
    clientPhone: Optional[str] = None
    businessName: Optional[str] = None
    businessDescription: Optional[str] = None
    websiteLink: Optional[str] = None
    socialLinks: Optional[SocialLinks] = None


class ClientUpdate(BaseModel):
    clientName: Optional[str] = None
    joinedDate: Optional[str] = None
    clientManager: Optional[str] = None
    managerEmail: Optional[str] = None
    managerPhone: Optional[str] = None
    clientEmail: Optional[str] = None
    clientPhone: Optional[str] = None
    businessName: Optional[str] = None
    businessDescription: Optional[str] = None
    websiteLink: Optional[str] = None
    socialLinks: Optional[SocialLinks] = None
    status: Optional[str] = None


class ClientOut(BaseModel):
    id: str
    sno: int
    clientName: str
    joinedDate: str
    clientManager: Optional[str] = None
    managerEmail: Optional[str] = None
    managerPhone: Optional[str] = None
    clientEmail: Optional[str] = None
    clientPhone: Optional[str] = None
    businessName: Optional[str] = None
    businessDescription: Optional[str] = None
    websiteLink: Optional[str] = None
    socialLinks: Optional[Dict[str, str]] = None
    status: str
    createdAt: str
    updatedAt: str


CALENDAR = [
    {
        "id": new_id(),
        "title": "Q1 Marketing Strategy",
        "date": "2026-01-05",
        "status": "Scheduled",
        "channel": "LinkedIn",
    },
    {
        "id": new_id(),
        "title": "Product Launch Announcement",
        "date": "2026-01-10",
        "status": "Draft",
        "channel": "Twitter",
    },
]

PLANNER_POSTS = [
    {
        "id": new_id(),
        "title": "Customer Success Story",
        "status": "Published",
        "scheduled_for": "2025-12-20",
    },
    {
        "id": new_id(),
        "title": "Quarterly Roadmap",
        "status": "Scheduled",
        "scheduled_for": "2026-01-15",
    },
]

LEAVE_REQUESTS = [
    {
        "id": new_id(),
        "employee": "John Smith",
        "type": "Annual Leave",
        "start_date": "2025-12-30",
        "end_date": "2026-01-03",
        "status": "Pending",
    },
    {
        "id": new_id(),
        "employee": "Sarah Johnson",
        "type": "Sick Leave",
        "start_date": "2025-12-29",
        "end_date": "2025-12-30",
        "status": "Approved",
    },
]

LEAVE_BALANCES = [
    {"id": new_id(), "employee": "John Smith", "annual": 12, "sick": 5, "personal": 3},
    {"id": new_id(), "employee": "Sarah Johnson", "annual": 8, "sick": 4, "personal": 2},
]

EMAIL_SIGNATURES = [
    {
        "id": new_id(),
        "name": "Executive Signature",
        "role": "C-Suite",
        "status": "Active",
        "updated_at": "2025-12-28",
    },
    {
        "id": new_id(),
        "name": "Sales Team Signature",
        "role": "Sales",
        "status": "Draft",
        "updated_at": "2025-12-27",
    },
]

ONBOARDING_CHECKLISTS = [
    {
        "id": new_id(),
        "employee": "John Smith",
        "role": "Software Developer",
        "progress": 75,
        "status": "In Progress",
        "due_date": "2026-01-20",
    },
    {
        "id": new_id(),
        "employee": "Sarah Johnson",
        "role": "Marketing Manager",
        "progress": 90,
        "status": "In Progress",
        "due_date": "2026-01-15",
    },
]

AI_POSTS: List[AiPost] = [
    AiPost(
        id=new_id(),
        title="Product Launch Post",
        content="Professional update: We are excited to launch our new product today.",
        channels=["LinkedIn", "Twitter"],
        status="Published",
        created_at=now_iso(),
    ),
    AiPost(
        id=new_id(),
        title="Industry Insights Post",
        content="Friendly tone: Here are 3 insights shaping the market this quarter.",
        channels=["Facebook", "Instagram"],
        status="Draft",
        created_at=now_iso(),
    ),
]


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "timestamp": now_iso()}


@app.post("/pagespec/generate")
async def generate_pagespec(payload: PageSpecGenerateRequest) -> Dict[str, Any]:
    user_prompt = build_user_prompt(payload)
    return await call_llm(SYSTEM_PROMPT, user_prompt)


@app.get("/sites", response_model=List[SiteOut])
def get_sites(db: Session = Depends(get_db)) -> List[SiteOut]:
    sites = db.execute(select(SiteRecord)).scalars().all()
    return [serialize_site(site) for site in sites]


@app.get("/sites/{site_id}", response_model=SiteOut)
def get_site(site_id: str, db: Session = Depends(get_db)) -> SiteOut:
    site = db.get(SiteRecord, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    return serialize_site(site)


@app.post("/sites", response_model=SiteOut)
async def create_site(payload: SiteCreate, db: Session = Depends(get_db)) -> SiteOut:
    existing = db.execute(select(SiteRecord).where(SiteRecord.slug == payload.slug)).scalar_one_or_none()
    if existing:
        raise HTTPException(status_code=409, detail="Slug already exists")
    
    # Generate website content using AI
    pagespec = None
    logger.info(f"Creating site: {payload.name}, description: {payload.description}")
    if payload.description:
        logger.info(f"[AI] Starting website generation for: {payload.name}")
        logger.info(f"[AI] LLM Provider: {LLM_PROVIDER}, Model: {LLM_MODEL}, API Key: {LLM_API_KEY[:10]}...")
        try:
            # Build the prompt for AI generation
            gen_request = PageSpecGenerateRequest(
                businessName=payload.name,
                businessType=payload.description,
                primaryGoal=payload.goal or "INFO",
                tone="professional",
                ctaType="FORM",
                ctaLabel="Get Started",
                brandColors=[
                    payload.branding.primaryColor if payload.branding else "#2563eb",
                    payload.branding.secondaryColor if payload.branding else "#0ea5e9"
                ],
                fontPreference=payload.branding.fontFamily if payload.branding else "Open Sans",
            )
            user_prompt = build_user_prompt(gen_request)
            logger.info(f"[AI] Calling LLM...")
            pagespec = await call_llm(SYSTEM_PROMPT, user_prompt)
            logger.info(f"[AI] Generation successful! Got {len(str(pagespec))} chars")
        except Exception as e:
            # Log error but don't fail site creation
            logger.error(f"[AI] Generation failed: {e}", exc_info=True)
            pagespec = None
    else:
        logger.info("No description provided, skipping AI generation")
    
    now = datetime.utcnow()
    site = SiteRecord(
        id=new_id(),
        name=payload.name,
        slug=payload.slug,
        status=normalize_status(payload.status),
        template_key=normalize_template_key(payload.templateKey),
        goal=payload.goal,
        description=payload.description,
        branding=payload.branding.dict() if payload.branding else None,
        pagespec=pagespec,
        created_at=now,
        updated_at=now,
    )
    db.add(site)
    db.commit()
    db.refresh(site)
    return serialize_site(site)


@app.put("/sites/{site_id}", response_model=SiteOut)
def update_site(site_id: str, payload: SiteUpdate, db: Session = Depends(get_db)) -> SiteOut:
    site = db.get(SiteRecord, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    if payload.slug and payload.slug != site.slug:
        existing = db.execute(select(SiteRecord).where(SiteRecord.slug == payload.slug)).scalar_one_or_none()
        if existing:
            raise HTTPException(status_code=409, detail="Slug already exists")
        site.slug = payload.slug
    if payload.name:
        site.name = payload.name
    if payload.status:
        site.status = normalize_status(payload.status)
    if payload.templateKey:
        site.template_key = normalize_template_key(payload.templateKey)
    if payload.goal is not None:
        site.goal = payload.goal
    if payload.description is not None:
        site.description = payload.description
    if payload.branding is not None:
        site.branding = payload.branding.dict()
    site.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(site)
    return serialize_site(site)


@app.delete("/sites/{site_id}")
def delete_site(site_id: str, db: Session = Depends(get_db)) -> dict:
    site = db.get(SiteRecord, site_id)
    if not site:
        raise HTTPException(status_code=404, detail="Site not found")
    db.delete(site)
    db.commit()
    return {"status": "deleted", "id": site_id}


@app.get("/templates")
def get_templates() -> List[dict]:
    return TEMPLATES


# ============== PROPOSAL ENDPOINTS ==============

@app.get("/proposals", response_model=List[ProposalOut])
def get_proposals(db: Session = Depends(get_db)) -> List[ProposalOut]:
    proposals = db.execute(select(ProposalRecord).order_by(ProposalRecord.created_at.desc())).scalars().all()
    return [serialize_proposal(p) for p in proposals]


@app.get("/proposals/{proposal_id}", response_model=ProposalOut)
def get_proposal(proposal_id: str, db: Session = Depends(get_db)) -> ProposalOut:
    proposal = db.get(ProposalRecord, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    return serialize_proposal(proposal)


@app.post("/proposals", response_model=ProposalOut)
def create_proposal(payload: ProposalCreate, db: Session = Depends(get_db)) -> ProposalOut:
    now = datetime.utcnow()
    proposal = ProposalRecord(
        id=new_id(),
        title=payload.title,
        client_name=payload.clientName,
        client_email=payload.clientEmail,
        project_type=payload.projectType,
        project_description=payload.projectDescription,
        budget_range=payload.budgetRange,
        timeline=payload.timeline,
        status=payload.status or "DRAFT",
        value=payload.value,
        content=payload.content,
        created_at=now,
        updated_at=now,
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    return serialize_proposal(proposal)


@app.post("/proposals/generate", response_model=ProposalOut)
async def generate_proposal(payload: ProposalGenerateRequest, db: Session = Depends(get_db)) -> ProposalOut:
    """Generate a proposal using AI and save it to the database."""
    logger.info(f"Generating proposal for client: {payload.clientName}")
    logger.info(f"Project type: {payload.projectType}")
    
    # Generate proposal content using AI
    content = None
    try:
        user_prompt = build_proposal_prompt(payload)
        logger.info("[AI] Calling LLM for proposal generation...")
        content = await call_llm(PROPOSAL_SYSTEM_PROMPT, user_prompt)
        logger.info("[AI] Proposal generation successful!")
    except Exception as e:
        logger.error(f"[AI] Proposal generation failed: {e}", exc_info=True)
        # Create a basic structure if AI fails
        content = {
            "title": f"Proposal for {payload.clientName}",
            "summary": {
                "overview": f"This proposal outlines our approach for {payload.projectType}.",
                "objectives": ["Deliver high-quality solution", "Meet project timeline", "Stay within budget"],
                "valueProposition": "Professional service with proven results."
            },
            "error": "AI generation failed - please edit this proposal manually"
        }
    
    # Create title from project info
    title = f"{payload.projectType} Proposal - {payload.clientName}"
    if content and isinstance(content, dict) and content.get("title"):
        title = content["title"]
    
    now = datetime.utcnow()
    proposal = ProposalRecord(
        id=new_id(),
        title=title,
        client_name=payload.clientName,
        client_email=payload.clientEmail,
        project_type=payload.projectType,
        project_description=payload.projectDescription,
        budget_range=payload.budgetRange,
        timeline=payload.timeline,
        status="DRAFT",
        value=payload.budgetRange,
        content=content,
        created_at=now,
        updated_at=now,
    )
    db.add(proposal)
    db.commit()
    db.refresh(proposal)
    
    logger.info(f"Proposal created with ID: {proposal.id}")
    return serialize_proposal(proposal)


@app.put("/proposals/{proposal_id}", response_model=ProposalOut)
def update_proposal(proposal_id: str, payload: ProposalUpdate, db: Session = Depends(get_db)) -> ProposalOut:
    proposal = db.get(ProposalRecord, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    
    if payload.title is not None:
        proposal.title = payload.title
    if payload.clientName is not None:
        proposal.client_name = payload.clientName
    if payload.clientEmail is not None:
        proposal.client_email = payload.clientEmail
    if payload.projectType is not None:
        proposal.project_type = payload.projectType
    if payload.projectDescription is not None:
        proposal.project_description = payload.projectDescription
    if payload.budgetRange is not None:
        proposal.budget_range = payload.budgetRange
    if payload.timeline is not None:
        proposal.timeline = payload.timeline
    if payload.status is not None:
        proposal.status = payload.status
    if payload.value is not None:
        proposal.value = payload.value
    if payload.content is not None:
        proposal.content = payload.content
    
    proposal.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(proposal)
    return serialize_proposal(proposal)


@app.delete("/proposals/{proposal_id}")
def delete_proposal(proposal_id: str, db: Session = Depends(get_db)) -> dict:
    proposal = db.get(ProposalRecord, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    db.delete(proposal)
    db.commit()
    return {"status": "deleted", "id": proposal_id}


class ProposalPDF(FPDF):
    """Custom PDF class for proposal documents."""
    
    def __init__(self):
        super().__init__()
        self.set_auto_page_break(auto=True, margin=15)
    
    def header(self):
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(100, 100, 100)
        self.cell(0, 10, "Business Proposal", align="R", new_x="LMARGIN", new_y="NEXT")
        self.ln(5)
    
    def footer(self):
        self.set_y(-15)
        self.set_font("Helvetica", "I", 8)
        self.set_text_color(128, 128, 128)
        self.cell(0, 10, f"Page {self.page_no()}", align="C")
    
    def section_title(self, title: str):
        self.set_font("Helvetica", "B", 14)
        self.set_text_color(30, 64, 175)  # Primary blue
        self.cell(0, 10, title, new_x="LMARGIN", new_y="NEXT")
        self.set_draw_color(30, 64, 175)
        self.line(10, self.get_y(), 200, self.get_y())
        self.ln(5)
    
    def body_text(self, text: str):
        if not text:
            return
        self.set_font("Helvetica", "", 10)
        self.set_text_color(50, 50, 50)
        self.set_x(self.l_margin)
        self.multi_cell(190, 6, str(text))
        self.ln(3)
    
    def bullet_point(self, text: str):
        if not text:
            return
        self.set_font("Helvetica", "", 10)
        self.set_text_color(50, 50, 50)
        # Use dash as bullet and combine with text
        safe_text = str(text).strip()
        if safe_text:
            # Reset x position to left margin before multi_cell
            self.set_x(self.l_margin)
            self.multi_cell(190, 6, f"  - {safe_text}")
    
    def key_value(self, key: str, value: str):
        if not key or not value:
            return
        self.set_font("Helvetica", "B", 10)
        self.set_text_color(80, 80, 80)
        # Write key and value on same starting line but allow value to wrap
        self.set_x(self.l_margin)
        self.cell(45, 6, str(key) + ":")
        self.set_font("Helvetica", "", 10)
        self.set_text_color(50, 50, 50)
        # Get current x position and calculate remaining width
        self.multi_cell(140, 6, str(value))


@app.get("/proposals/{proposal_id}/pdf")
def export_proposal_pdf(proposal_id: str, db: Session = Depends(get_db)) -> Response:
    """Export proposal as PDF document."""
    proposal = db.get(ProposalRecord, proposal_id)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    
    pdf = ProposalPDF()
    pdf.add_page()
    
    # Title
    pdf.set_font("Helvetica", "B", 24)
    pdf.set_text_color(30, 30, 30)
    title = proposal.title or "Business Proposal"
    pdf.multi_cell(0, 12, title, align="C")
    pdf.ln(5)
    
    # Client info
    if proposal.client_name:
        pdf.set_font("Helvetica", "", 12)
        pdf.set_text_color(80, 80, 80)
        pdf.cell(0, 8, f"Prepared for: {proposal.client_name}", align="C", new_x="LMARGIN", new_y="NEXT")
    
    # Date
    pdf.set_font("Helvetica", "I", 10)
    pdf.set_text_color(120, 120, 120)
    date_str = proposal.created_at.strftime("%B %d, %Y") if proposal.created_at else datetime.utcnow().strftime("%B %d, %Y")
    pdf.cell(0, 8, f"Date: {date_str}", align="C", new_x="LMARGIN", new_y="NEXT")
    pdf.ln(10)
    
    content = proposal.content
    if not content:
        pdf.body_text("No content available for this proposal.")
        pdf_bytes = pdf.output()
        return Response(
            content=bytes(pdf_bytes),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=proposal-{proposal_id}.pdf"}
        )
    
    # Executive Summary
    if content.get("summary"):
        summary = content["summary"]
        pdf.section_title("Executive Summary")
        if summary.get("overview"):
            pdf.body_text(summary["overview"])
        
        if summary.get("objectives"):
            pdf.set_font("Helvetica", "B", 11)
            pdf.set_text_color(50, 50, 50)
            pdf.cell(0, 8, "Objectives:", new_x="LMARGIN", new_y="NEXT")
            for obj in summary["objectives"]:
                pdf.bullet_point(obj)
        
        if summary.get("valueProposition"):
            pdf.ln(3)
            pdf.set_font("Helvetica", "I", 10)
            pdf.set_text_color(30, 64, 175)
            pdf.multi_cell(0, 6, summary["valueProposition"])
        pdf.ln(5)
    
    # Project Scope
    if content.get("scope"):
        scope = content["scope"]
        pdf.section_title("Project Scope")
        
        if scope.get("included"):
            pdf.set_font("Helvetica", "B", 11)
            pdf.set_text_color(50, 50, 50)
            pdf.cell(0, 8, "What's Included:", new_x="LMARGIN", new_y="NEXT")
            for item in scope["included"]:
                if isinstance(item, dict):
                    pdf.bullet_point(f"{item.get('item', '')}: {item.get('description', '')}")
                else:
                    pdf.bullet_point(str(item))
        
        if scope.get("excluded"):
            pdf.ln(3)
            pdf.set_font("Helvetica", "B", 11)
            pdf.cell(0, 8, "Not Included:", new_x="LMARGIN", new_y="NEXT")
            for item in scope["excluded"]:
                pdf.bullet_point(str(item))
        
        if scope.get("deliverables"):
            pdf.ln(3)
            pdf.set_font("Helvetica", "B", 11)
            pdf.cell(0, 8, "Deliverables:", new_x="LMARGIN", new_y="NEXT")
            for d in scope["deliverables"]:
                if isinstance(d, dict):
                    pdf.bullet_point(f"{d.get('name', '')}: {d.get('description', '')} ({d.get('timeline', '')})")
                else:
                    pdf.bullet_point(str(d))
        pdf.ln(5)
    
    # Timeline
    if content.get("timeline"):
        timeline = content["timeline"]
        pdf.section_title("Project Timeline")
        
        if timeline.get("totalDuration"):
            pdf.key_value("Total Duration", timeline["totalDuration"])
            pdf.ln(3)
        
        if timeline.get("phases"):
            for phase in timeline["phases"]:
                if isinstance(phase, dict):
                    pdf.set_font("Helvetica", "B", 10)
                    pdf.set_text_color(30, 64, 175)
                    pdf.cell(0, 6, f"{phase.get('name', '')} ({phase.get('duration', '')})", new_x="LMARGIN", new_y="NEXT")
                    if phase.get("tasks"):
                        for task in phase["tasks"]:
                            pdf.bullet_point(str(task))
                    pdf.ln(2)
        pdf.ln(5)
    
    # Investment
    if content.get("investment"):
        investment = content["investment"]
        pdf.section_title("Investment")
        
        if investment.get("breakdown"):
            for item in investment["breakdown"]:
                if isinstance(item, dict):
                    pdf.set_font("Helvetica", "", 10)
                    pdf.set_text_color(50, 50, 50)
                    pdf.cell(100, 6, f"{item.get('item', '')}")
                    pdf.set_font("Helvetica", "B", 10)
                    pdf.cell(0, 6, item.get("amount", ""), new_x="LMARGIN", new_y="NEXT")
                    if item.get("description"):
                        pdf.set_font("Helvetica", "I", 9)
                        pdf.set_text_color(100, 100, 100)
                        pdf.cell(0, 5, f"  {item['description']}", new_x="LMARGIN", new_y="NEXT")
        
        if investment.get("total"):
            pdf.ln(3)
            pdf.set_draw_color(30, 64, 175)
            pdf.line(10, pdf.get_y(), 200, pdf.get_y())
            pdf.ln(2)
            pdf.set_font("Helvetica", "B", 12)
            pdf.set_text_color(30, 64, 175)
            pdf.cell(100, 8, "Total")
            pdf.cell(0, 8, investment["total"], new_x="LMARGIN", new_y="NEXT")
        
        if investment.get("paymentTerms"):
            pdf.ln(3)
            pdf.key_value("Payment Terms", investment["paymentTerms"])
        pdf.ln(5)
    
    # Why Us
    if content.get("whyUs"):
        why_us = content["whyUs"]
        headline = why_us.get("headline", "Why Choose Us")
        pdf.section_title(headline)
        
        if why_us.get("points"):
            for point in why_us["points"]:
                if isinstance(point, dict):
                    pdf.set_font("Helvetica", "B", 10)
                    pdf.set_text_color(50, 50, 50)
                    pdf.cell(0, 6, point.get("title", ""), new_x="LMARGIN", new_y="NEXT")
                    pdf.set_font("Helvetica", "", 10)
                    pdf.multi_cell(0, 5, point.get("description", ""))
                    pdf.ln(2)
        pdf.ln(5)
    
    # Next Steps
    if content.get("nextSteps"):
        pdf.section_title("Next Steps")
        for step in content["nextSteps"]:
            if isinstance(step, dict):
                pdf.set_font("Helvetica", "B", 10)
                pdf.set_text_color(30, 64, 175)
                pdf.cell(10, 6, f"{step.get('step', '')}.")
                pdf.set_text_color(50, 50, 50)
                pdf.cell(0, 6, step.get("action", ""), new_x="LMARGIN", new_y="NEXT")
                pdf.set_font("Helvetica", "", 10)
                pdf.multi_cell(0, 5, f"   {step.get('description', '')}")
                pdf.ln(2)
        pdf.ln(5)
    
    # Terms & Conditions
    if content.get("terms"):
        terms = content["terms"]
        pdf.section_title("Terms & Conditions")
        
        if terms.get("validity"):
            pdf.key_value("Proposal Validity", terms["validity"])
        if terms.get("revisions"):
            pdf.key_value("Revisions", terms["revisions"])
        if terms.get("warranty"):
            pdf.key_value("Warranty", terms["warranty"])
        if terms.get("confidentiality"):
            pdf.key_value("Confidentiality", terms["confidentiality"])
    
    # Generate PDF bytes
    pdf_bytes = pdf.output()
    
    # Create filename from title
    safe_title = "".join(c for c in (proposal.title or "proposal") if c.isalnum() or c in " -_").strip()
    safe_title = safe_title[:50] if len(safe_title) > 50 else safe_title
    filename = f"{safe_title.replace(' ', '_')}.pdf"
    
    return Response(
        content=bytes(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


# ============== CONTENT PLANNER ENDPOINTS ==============

@app.get("/content-posts", response_model=List[ContentPostOut])
def get_content_posts(db: Session = Depends(get_db)) -> List[ContentPostOut]:
    posts = db.execute(select(ContentPostRecord).order_by(ContentPostRecord.created_at.desc())).scalars().all()
    return [serialize_content_post(p) for p in posts]


@app.get("/content-posts/{post_id}", response_model=ContentPostOut)
def get_content_post(post_id: str, db: Session = Depends(get_db)) -> ContentPostOut:
    post = db.get(ContentPostRecord, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Content post not found")
    return serialize_content_post(post)


@app.post("/content-posts", response_model=ContentPostOut)
def create_content_post(payload: ContentPostCreate, db: Session = Depends(get_db)) -> ContentPostOut:
    now = datetime.utcnow()
    scheduled_date = None
    if payload.scheduledDate:
        try:
            scheduled_date = datetime.fromisoformat(payload.scheduledDate.replace("Z", "+00:00"))
        except ValueError:
            scheduled_date = None
    
    post = ContentPostRecord(
        id=new_id(),
        title=payload.title,
        content=payload.content,
        channel=payload.channel,
        status=payload.status or "DRAFT",
        scheduled_date=scheduled_date,
        tags=payload.tags,
        media_urls=payload.mediaUrls,
        created_at=now,
        updated_at=now,
    )
    db.add(post)
    db.commit()
    db.refresh(post)
    return serialize_content_post(post)


@app.post("/content-posts/generate-ideas")
async def generate_content_ideas(payload: ContentIdeaRequest) -> Dict[str, Any]:
    """Generate content ideas using AI."""
    logger.info(f"Generating content ideas for topic: {payload.topic}, channel: {payload.channel}")
    
    try:
        user_prompt = build_content_prompt(payload)
        logger.info("[AI] Calling LLM for content ideas...")
        result = await call_llm(CONTENT_SYSTEM_PROMPT, user_prompt)
        logger.info("[AI] Content idea generation successful!")
        return result
    except Exception as e:
        logger.error(f"[AI] Content idea generation failed: {e}", exc_info=True)
        # Return fallback ideas
        return {
            "ideas": [
                {
                    "title": f"Engaging post about {payload.topic}",
                    "content": f"Share your thoughts about {payload.topic} with your audience.",
                    "hashtags": [payload.topic.replace(" ", "")],
                    "bestTimeToPost": "9:00 AM - 11:00 AM",
                    "engagementTip": "Ask a question to encourage comments"
                }
            ],
            "error": "AI generation failed - showing fallback ideas"
        }


@app.put("/content-posts/{post_id}", response_model=ContentPostOut)
def update_content_post(post_id: str, payload: ContentPostUpdate, db: Session = Depends(get_db)) -> ContentPostOut:
    post = db.get(ContentPostRecord, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Content post not found")
    
    if payload.title is not None:
        post.title = payload.title
    if payload.content is not None:
        post.content = payload.content
    if payload.channel is not None:
        post.channel = payload.channel
    if payload.status is not None:
        post.status = payload.status
        if payload.status == "PUBLISHED" and not post.published_date:
            post.published_date = datetime.utcnow()
    if payload.scheduledDate is not None:
        try:
            post.scheduled_date = datetime.fromisoformat(payload.scheduledDate.replace("Z", "+00:00"))
        except ValueError:
            pass
    if payload.tags is not None:
        post.tags = payload.tags
    if payload.mediaUrls is not None:
        post.media_urls = payload.mediaUrls
    
    post.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(post)
    return serialize_content_post(post)


@app.delete("/content-posts/{post_id}")
def delete_content_post(post_id: str, db: Session = Depends(get_db)) -> dict:
    post = db.get(ContentPostRecord, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Content post not found")
    db.delete(post)
    db.commit()
    return {"status": "deleted", "id": post_id}


# Legacy endpoints for backward compatibility
@app.get("/calendar")
def get_calendar(db: Session = Depends(get_db)) -> List[dict]:
    posts = db.execute(select(ContentPostRecord).where(ContentPostRecord.scheduled_date.isnot(None)).order_by(ContentPostRecord.scheduled_date)).scalars().all()
    if not posts:
        return CALENDAR  # Return mock data if no posts
    return [
        {
            "id": p.id,
            "title": p.title,
            "date": p.scheduled_date.strftime("%Y-%m-%d") if p.scheduled_date else None,
            "status": p.status,
            "channel": p.channel,
        }
        for p in posts
    ]


@app.get("/posts")
def get_planner_posts(db: Session = Depends(get_db)) -> List[dict]:
    posts = db.execute(select(ContentPostRecord).order_by(ContentPostRecord.created_at.desc())).scalars().all()
    if not posts:
        return PLANNER_POSTS  # Return mock data if no posts
    return [
        {
            "id": p.id,
            "title": p.title,
            "status": p.status,
            "scheduled_for": p.scheduled_date.strftime("%Y-%m-%d") if p.scheduled_date else None,
        }
        for p in posts
    ]


@app.get("/leave-requests")
def get_leave_requests() -> List[dict]:
    return LEAVE_REQUESTS


@app.get("/leave-balances")
def get_leave_balances() -> List[dict]:
    return LEAVE_BALANCES


@app.get("/email-signatures")
def get_email_signatures() -> List[dict]:
    return EMAIL_SIGNATURES


@app.get("/onboarding-checklists")
def get_onboarding_checklists() -> List[dict]:
    return ONBOARDING_CHECKLISTS


@app.get("/ai-posts", response_model=List[AiPost])
def get_ai_posts() -> List[AiPost]:
    return AI_POSTS


@app.post("/ai-posts/generate", response_model=AiPost)
def generate_ai_post(payload: AiPostGenerateRequest) -> AiPost:
    tone = payload.tone or "Professional"
    channels = payload.channels or ["LinkedIn"]
    title = payload.prompt[:50] if payload.prompt else "AI Generated Post"
    content = f"{tone} update: {payload.prompt}"
    post = AiPost(
        id=new_id(),
        title=title,
        content=content,
        channels=channels,
        status="Draft",
        created_at=now_iso(),
    )
    AI_POSTS.append(post)
    return post


# ============== CLIENT ACTIVATION ENDPOINTS ==============

@app.get("/clients", response_model=List[ClientOut])
def get_clients(db: Session = Depends(get_db)) -> List[ClientOut]:
    clients = db.execute(select(ClientRecord).order_by(ClientRecord.joined_date.desc())).scalars().all()
    return [serialize_client(c, sno=i+1) for i, c in enumerate(clients)]


@app.get("/clients/{client_id}", response_model=ClientOut)
def get_client(client_id: str, db: Session = Depends(get_db)) -> ClientOut:
    client = db.get(ClientRecord, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    return serialize_client(client, sno=1)


@app.post("/clients", response_model=ClientOut)
def create_client(payload: ClientCreate, db: Session = Depends(get_db)) -> ClientOut:
    now = datetime.utcnow()
    joined_date = now
    if payload.joinedDate:
        try:
            joined_date = datetime.fromisoformat(payload.joinedDate.replace("Z", "+00:00"))
        except ValueError:
            joined_date = now
    
    # Convert social links to dict if provided
    social_links_dict = None
    if payload.socialLinks:
        social_links_dict = payload.socialLinks.model_dump(exclude_none=True)
    
    client = ClientRecord(
        id=new_id(),
        client_name=payload.clientName,
        joined_date=joined_date,
        client_manager=payload.clientManager,
        manager_email=payload.managerEmail,
        manager_phone=payload.managerPhone,
        client_email=payload.clientEmail,
        client_phone=payload.clientPhone,
        business_name=payload.businessName,
        business_description=payload.businessDescription,
        website_link=payload.websiteLink,
        social_links=social_links_dict,
        status="PENDING",
        created_at=now,
        updated_at=now,
    )
    db.add(client)
    db.commit()
    db.refresh(client)
    
    # Get count for sno
    count = db.execute(select(ClientRecord)).scalars().all()
    return serialize_client(client, sno=len(count))


@app.put("/clients/{client_id}", response_model=ClientOut)
def update_client(client_id: str, payload: ClientUpdate, db: Session = Depends(get_db)) -> ClientOut:
    client = db.get(ClientRecord, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    
    if payload.clientName is not None:
        client.client_name = payload.clientName
    if payload.joinedDate is not None:
        try:
            client.joined_date = datetime.fromisoformat(payload.joinedDate.replace("Z", "+00:00"))
        except ValueError:
            pass
    if payload.clientManager is not None:
        client.client_manager = payload.clientManager
    if payload.managerEmail is not None:
        client.manager_email = payload.managerEmail
    if payload.managerPhone is not None:
        client.manager_phone = payload.managerPhone
    if payload.clientEmail is not None:
        client.client_email = payload.clientEmail
    if payload.clientPhone is not None:
        client.client_phone = payload.clientPhone
    if payload.businessName is not None:
        client.business_name = payload.businessName
    if payload.businessDescription is not None:
        client.business_description = payload.businessDescription
    if payload.websiteLink is not None:
        client.website_link = payload.websiteLink
    if payload.socialLinks is not None:
        client.social_links = payload.socialLinks.model_dump(exclude_none=True)
    if payload.status is not None:
        client.status = payload.status
    
    client.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(client)
    return serialize_client(client, sno=1)


@app.post("/clients/{client_id}/activate", response_model=ClientOut)
def activate_client(client_id: str, db: Session = Depends(get_db)) -> ClientOut:
    client = db.get(ClientRecord, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    
    client.status = "ACTIVE"
    client.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(client)
    return serialize_client(client, sno=1)


@app.delete("/clients/{client_id}")
def delete_client(client_id: str, db: Session = Depends(get_db)) -> dict:
    client = db.get(ClientRecord, client_id)
    if not client:
        raise HTTPException(status_code=404, detail="Client not found")
    db.delete(client)
    db.commit()
    return {"status": "deleted", "id": client_id}
