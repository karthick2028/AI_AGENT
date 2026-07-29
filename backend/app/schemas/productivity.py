from pydantic import BaseModel, Field


class ProductivityScoreRequest(BaseModel):
    completed:         int = Field(default=0, ge=0)
    pending:           int = Field(default=0, ge=0)
    overdue:           int = Field(default=0, ge=0)
    meetings_attended: int = Field(default=0, ge=0)
    meetings_expected: int = Field(default=0, ge=0)


class ScoreComponent(BaseModel):
    ratio:  float
    points: float
    weight: int


class ProductivityScoreResponse(BaseModel):
    score:      int                        # 0–100
    grade:      str
    color:      str
    breakdown:  dict[str, ScoreComponent]
    inputs:     ProductivityScoreRequest
