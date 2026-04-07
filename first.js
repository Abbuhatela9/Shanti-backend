import http from "http";
import url from "url";

const server=http.createServer((req,res)=>{
    if(req.url.endsWith("/")){
        return res.end("hello world");
    }
    if(req.url.startsWith("/getAge")){
        const parsedUrl=url.parse(req.url,true);
        const age=Number(parsedUrl.query.age);
        const gender=parsedUrl.query.gender;

        const genderList=["male","female"];
  
        // console.log(parsedUrl,age,gender);


        // validation->

        if(age==="" || gender===""){
            return res.end("all fields are required")
        }
        
        if(age < 0 || age > 100 || isNaN(age)){
           return  res.end("please enter valid age between 0 and 100")
        }
        if(!genderList.includes(gender.toLowerCase())){
            return res.end("please select gender in between male or female");
        }

        res.end("everything is okay");


       
    }
    
});
server.listen(3000,()=>{
    console.log("server is listening on port 3000");
})