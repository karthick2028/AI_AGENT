from pydantic import BaseModel, Field


class RecommendationRequest(BaseModel):
    score:          int = Field(default=0,  ge=0, le=100)
    pending:        int = Field(default=0,  ge=0)
    overdue:        int = Field(default=0,  ge=0)
    meetings_today: int = Field(default=0,  ge=0)
    high_priority:  int = Field(default=0,  ge=0)


class Recommendation(BaseModel):
    title:    str
    message:  str
    priority: str        # high | medium | low
    tags:     list[str]


class RecommendationResponse(BaseModel):
    score:          int
    pending:        int
    overdue:        int
    meetings_today: int
    high_priority:  int
    daily_suggestion:     Recommendation
    focus_recommendation: Recommendation
    time_management:      Recommendation
