const cleanTranscript = (text: string): string => {
    return text
        .replace(/\r\n/g, "\n")       //Normalizes Windows line breaks.
        .replace(/[ \t]+/g, " ")      //Replaces repeated spaces and tabs with a single space.
        .replace(/\n+/g, " ")         //Replaces line breaks with spaces
        .trim();                      //Removes whitespace at the beginning and end.
};

export default cleanTranscript;