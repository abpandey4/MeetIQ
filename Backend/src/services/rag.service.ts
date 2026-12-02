import semanticSearch from "./semanticSearch.service.js";
import assembleContext from "./context.service.js";

const AI_SERVICE_URL = process.env.AI_SERVICE_URL;

interface AnswerResponse{
    success: boolean;
    answer: string;
    answerFound: boolean;
}

interface RagResponse{
    answer: string;
    answerFound: boolean;
    sources: {
        sourceId: string;
        transcriptId: string;
        chunkIndex: number;
        text: string;
        score?: number | undefined;
        start?: number | undefined;
        end?: number | undefined;
    }[];
}

const generateRagAnswer = async(question: string, meetingId: string): Promise<RagResponse> =>{
    if(!AI_SERVICE_URL){
        throw new Error("AI_SERVICE_URL is not configured");
    }

    const retrievedChunks = await semanticSearch(question, meetingId);

    if(retrievedChunks.length === 0){
        return{
            answer: "No relevent information was found in this meeting",
            answerFound: false,
            sources: []
        }
    }

    const {context, contextText} = assembleContext(retrievedChunks);

    const requestBody = {
        question, 
        context: contextText
    };

    console.log("RAG request body type:", typeof requestBody);
    console.log("RAG request body keys:", Object.keys(requestBody));

    const response = await fetch(`${AI_SERVICE_URL}/answer`,{
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            question,
            context: contextText
        })
    });

    if(!response.ok){
        const errorBody = await response.text();

        console.error("RAG answer request failed:",{
            status: response.status,
            body: errorBody
        });

        throw new Error(`AI answer service failed with status ${response.status}`);
    }

    const data = await response.json() as AnswerResponse;

    if(
        !data.success ||
        typeof data.answer !== "string" ||
        typeof data.answerFound !== "boolean"
    ){
        throw new Error("Invalid response from AI answer service");
    }

    return{
        answer: data.answer,
        answerFound: data.answerFound,
        sources: data.answerFound ? context : []
    };
};

export default generateRagAnswer;