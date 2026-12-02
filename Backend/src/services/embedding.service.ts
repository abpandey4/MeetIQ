const AI_SERVICE_URL = process.env.AI_SERVICE_URL;

interface EmbeddingResponse{
    success: boolean;
    dimensions: number;
    embedding: number[]; 
}

const generateEmbedding = async (text: string): Promise<number[]> =>{
    if(!AI_SERVICE_URL){
        throw new Error("AI_SERVICE_URL is not configured")
    }

    const response = await fetch(`${AI_SERVICE_URL}/embed`,{
        method: "POST",
        headers:{
            "Content-Type": "application/json"
        },
        body: JSON.stringify({text})
    });

    if(!response.ok){

        const errorBody = await response.text();

        console.error("Embedding request failed:",{
            url: `${AI_SERVICE_URL}/embed`,
            status: response.status,
            body: errorBody
        });
        throw new Error(`Embedding service failed with status ${response.status}`);
    }

    const data = await response.json() as EmbeddingResponse;

    if(
        !data.success ||
        !Array.isArray(data.embedding) ||
        data.embedding.length === 0 ||
        !data.embedding.every(value => Number.isFinite(value))
    ){
        throw new Error("Invalid Embdedding response from AI service ")
    }
    
    return data.embedding;
};

export default generateEmbedding;