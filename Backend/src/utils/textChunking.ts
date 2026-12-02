interface TextChunk {
    chunkIndex: number;
    text: string;
}

const chunkText = (
    text: string,
    chunkSize: number = 500,
    overlap: number = 50

): TextChunk[] =>{

    if(!text.trim()){
        return[];
    }

    if(chunkSize <= 0 || overlap < 0 || overlap >= chunkSize){
        throw new Error("Invalid chunk size or overlap");
    }

    const words = text.trim().split(/\s+/);
    const chunks: TextChunk[] = [];

    const step = chunkSize - overlap;

    for(let i = 0; i< words.length; i+=step){
        
        const chunkWords =words.slice(i, i+ chunkSize);

        chunks.push({
            chunkIndex: chunks.length,
            text: chunkWords.join(" ")
        });

        if( i + chunkSize >= words.length){
            break;
        }
    }
    return chunks;
}

export default chunkText;