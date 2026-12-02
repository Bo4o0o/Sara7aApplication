const RATE_LIMIT = 5;
const WINDOWS_MS = 5 * 60 * 1000 ;
const ipRequest = [];

const blockedIps  = new Set();
const unBlockedTimers = new Map();;
export const customerRateLimiter = () =>{
    return (req,res,next) =>{
        const ip = req.ip;
    const currentTime = Date.now();
    if(blockedIps.has(ip)){
        return res.status(403).json({message:"Blocked Ip,try again later"})
    }
    if(!ipRequest[ip]){
        ipRequest[ip] = {
            count :1,
            startTime : currentTime,
        };
        return next();
    }
    const diff = currentTime - ipRequest[ip].startTime;
    if(diff < WINDOWS_MS) {
        ipRequest[ip].count++;
        if(ipRequest[ip].count > RATE_LIMIT){
            blockedIps.add(ip)
            if(!unBlockedTimers.has(ip)){
                const timer = setTimeout(()=>{
                    blockedIps.delete(ip)
                    unBlockedTimers.delete(ip)
                }, WINDOWS_MS)
                unBlockedTimers.set(ip,timer)
            }
            return res.status(429).json({ message:"Too Many requested , you are blocked"})
        }
    } else {
        ipRequest[ip] = {
            count:1,
            startTime:currentTime,
        };
    }
    next();
}
};
