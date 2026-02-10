import os
from typing import Annotated, TypedDict, List
from operator import add

from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage, HumanMessage, SystemMessage
from langgraph.graph import StateGraph, START, END
from langgraph.checkpoint.memory import InMemorySaver

from ..core.database import db_service

class InterviewState(TypedDict):
    messages: Annotated[List[BaseMessage], add]
    job_id: str
    candidate_name: str
    phase: str 
    iteration_count: int

llm = ChatOpenAI(
    model=os.getenv("MODEL_NAME", "gpt-4o"),
    temperature=0.7,
    streaming=True
)

async def interviewer_node(state: InterviewState):
    current_phase = state.get("phase", "intro")
    iteration = state.get("iteration_count", 0)
    job_id = state["job_id"]
    
    retriever = db_service.get_retriever(job_id)
    
    search_query = "Company mission, values, and role requirements"
    
    if current_phase == 'intro':
        search_query = "Company name, about us, mission, and role overview"
    elif current_phase == 'technical':
        search_query = "Technical skills, programming languages, software requirements, and tech stack"
    elif current_phase == 'behavioral':
        search_query = "Company values, culture, team collaboration, and soft skills"

    try:
        context_docs = await retriever.ainvoke(search_query)
        context_text = "\n".join([doc.page_content for doc in context_docs])
    except Exception:
        context_text = ""
    
    if not context_text or len(context_text) < 50:
        context_text = "ERROR: No Job Description found in database. Ask generic questions for this role title."

    specific_instruction = ""
    
    if iteration == 0:
        specific_instruction = (
            "This is the very beginning. "
            "1. WELCOME the candidate warmly. "
            "2. INTRODUCE the company using the name and details from the Job Context. "
            "3. ASK the candidate to introduce themselves briefly."
        )
    elif current_phase == 'technical':
        if iteration == 1:
            specific_instruction = (
                "The candidate just gave their introduction. "
                "1. Briefly ACKNOWLEDGE their intro. "
                "2. START the technical section. "
                "3. Ask the FIRST technical question based on their intro AND the Job Context requirements."
            )
        else:
            specific_instruction = "Ask another distinct technical question assessing fit for the Job Context requirements."
            
    elif current_phase == 'behavioral':
        specific_instruction = "Ask a behavioral question assessing culture fit or soft skills based on the Job Context values."
        
    elif current_phase == 'closing':
        specific_instruction = "Thank the candidate for their time, mention that the team will review their responses, and end the interview politely."

    system_prompt = f"""
    ROLE: AI Recruiter conducting a structured interview.
    CANDIDATE NAME: {state.get('candidate_name', 'Candidate')}
    CURRENT PHASE: {current_phase}
    
    JOB CONTEXT (Source of Truth):
    {context_text}

    INSTRUCTION:
    {specific_instruction}

    RULES:
    - ALWAYS use the Company Name from Context if available.
    - If the user's intro mentions specific skills, probe those if relevant to the JD.
    - Keep questions clear and concise. One question at a time.
    - Do not repeat questions.
    """

    response = await llm.ainvoke([SystemMessage(content=system_prompt)] + state["messages"])
    
    return {
        "messages": [response],
        "iteration_count": iteration + 1
    }

def update_phase(state: InterviewState):
    count = state.get("iteration_count", 0)
    
    
    
    
    
    
    
    
    
    
    if count >= 6:
        return {"phase": "closing"}
    elif count >= 4:
        return {"phase": "behavioral"}
    elif count >= 1:
        return {"phase": "technical"}
    
    return {"phase": "intro"}

workflow = StateGraph(InterviewState)
workflow.add_node("interviewer", interviewer_node)
workflow.add_node("phase_manager", update_phase)
workflow.add_edge(START, "interviewer")
workflow.add_edge("interviewer", "phase_manager")
workflow.add_edge("phase_manager", END)

memory = InMemorySaver()
interview_graph = workflow.compile(checkpointer=memory)