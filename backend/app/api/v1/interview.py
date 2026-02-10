from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid


from app.graph.workflow import interview_graph 

router = APIRouter(prefix="/interview", tags=["Interview"])


class StartInterviewRequest(BaseModel):
    job_id: str
    candidate_name: str

class ChatRequest(BaseModel):
    thread_id: str
    message: str



@router.post("/start")
async def start_interview(request: StartInterviewRequest):
    try:
        thread_id = str(uuid.uuid4())
        config = {"configurable": {"thread_id": thread_id}}
        
        
        initial_state = {
            "messages": [
                ("user", f"Start the interview now. Your name is Maya. Introduce yourself as Maya and start the interview for the candidate {request.candidate_name}.")
            ],
            "job_id": request.job_id,
            "candidate_name": request.candidate_name,
            "phase": "intro",
            "iteration_count": 0
        }

        result = await interview_graph.ainvoke(initial_state, config)
        ai_reply = result['messages'][-1].content
        
        return {
            "thread_id": thread_id,
            "reply": ai_reply
        }
    except Exception as e:
        print(f"Error starting interview: {e}")
        return {
            "thread_id": str(uuid.uuid4()),
            "reply": f"Hello {request.candidate_name}, my name is Maya and I'll be your interviewer today. Shall we get started?"
        }
@router.post("/chat")
async def chat_interview(request: ChatRequest):
    try:
        
        config = {"configurable": {"thread_id": request.thread_id}}
        
        
        
        input_message = {
            "messages": [("user", request.message)]
        }
        
        result = await interview_graph.ainvoke(input_message, config)
        
        
        ai_reply = result['messages'][-1].content
        
        return {
            "reply": ai_reply
        }
    except Exception as e:
        print(f"Chat Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))