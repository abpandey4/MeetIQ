import redisClient from "../config/redis.js";

const MEETING_CACHE_TTL = 60;

const getMeetingCacheKey = (meetingId: string):string =>{
    return `meetiq:meeting:${meetingId}`;
};

const getCacheMeeting = async(meetingId:string):Promise<string | null> =>{
    try{
        if(!redisClient.isReady){
            console.warn("Redis is unavilable.Skipping cache read.");
            return null;
        }
        const cacheKey = getMeetingCacheKey(meetingId);

        return redisClient.get(cacheKey);
    }catch(error){
        console.error("Redis cache read failed:", error);
        return null;
    }
    
};

const cacheMeeting = async(
    meetingId: string,
    meetingData: unknown
): Promise<void> =>{
    try {

        if(!redisClient.isReady){
            console.warn("Redis is unavailable.Skipping cache write");
            return;
        }
        const cacheKey = getMeetingCacheKey(meetingId);

        await redisClient.set(
        cacheKey,
        JSON.stringify(meetingData),
        { EX: MEETING_CACHE_TTL }
    );
    } catch (error) {
        console.error("Redis cache write failed:", error);
    }
    
};

const invalidateMeetingCache = async(
    meetingId: string
): Promise<void> =>{

    try {

        if(!redisClient.isReady){
            console.warn("Redis is unavailable. Skipping cache invalidation.");
            return;
        }
        const cacheKey = getMeetingCacheKey(meetingId);

        await redisClient.del(cacheKey);
    } catch (error) {
        console.error("Redis cache invalidation failed:",error)
    }
    
};


export {
    getMeetingCacheKey,
    getCacheMeeting,
    cacheMeeting,
    invalidateMeetingCache
};