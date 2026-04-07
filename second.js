// import http from "http";
// import url from "url";

// const db = [];
// const server = http.createServer((req, res) => {
//   const parsedUrl = url.parse(req.url, true);
//   if (req.url.startsWith("/signUp")) {
//     const { name, email, password, mobileNo } = parsedUrl.query;

//     // if (name === "" || email === "" || password === "" || mobileNo === "") {
//     //   return res.end("all fields are required");
//     // }

//     if (!name || !email || !password || !mobileNo) {
//       return res.end("all fields are required");
//     }
//     if (name.length < 3) {
//       return res.end("name should be greater than or equal to 3 letter");
//     }
//     let emailArr = email.split("");
//     let indexOfdot = emailArr.indexOf(".");

//     if (
//       !email.includes("@") ||
//       !(indexOfdot == emailArr.length - 4 || indexOfdot == emailArr.length - 3)
//     ) {
//       return res.end("email should be valid");
//     }

//     if (password.length < 6) {
//       return res.end("password should be containing atleast 6 characters");
//     }

//     if (mobileNo.length != 10 || Number(mobileNo[0]) < 6 || isNaN(mobileNo)) {
//       return res.end("enter a valid 10 digit number");
//     }

//     if (db.some((user) => user.email === email)) {
//       return res.end("email already registered");
//     }

//     const user = {
//       name,
//       email,
//       password,
//       mobileNo,
//     };
//     db.push(user);
//     res.setHeader("Content-Type", "application/json");
//     return res.end(JSON.stringify({ message: "successFully SignUp", user }));
//   } else if (req.url.startsWith("/login")) {
//     const { email, password } = parsedUrl.query;

//     if (!email || !password) {
//       return res.end("all fields required");
//     }

//     let emailArr = email.split("");
//     let indexOfdot = emailArr.indexOf(".");

//     if (
//       !email.includes("@") ||
//       !(indexOfdot == emailArr.length - 4 || indexOfdot == emailArr.length - 3)
//     ) {
//       return res.end("email should be valid");
//     }

//     if (password.length < 6) {
//       return res.end("password should be containing atleast 6 characters");
//     }

//     const userIndex = db.findIndex((user) => user.email === email);
//     if (userIndex === -1) {
//       return res.end("user not found");
//     }
//     const user = db[userIndex];
//     if (user.password !== password) {
//       return res.end("please enter correct password");
//     }
//     res.end(
//       JSON.stringify({
//         message: "login successful",
//         user,
//       })
//     );
//   }
// });
// server.listen(3000, () => {
//   console.log("server is listening on port 3000");
// });

import http from "http";
import url from "url";

const db = [];

const isRequired = (...fields) => fields.every(Boolean);

const isValidName = (name) => name.trim().length >= 3;

const isValidPassword = (password) => password.length >= 6;

const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,3}$/.test(email);

const isValidMobile = (mobile) =>
  /^[6-9]\d{9}$/.test(mobile);


const server = http.createServer((req, res) => {
  const { query } = url.parse(req.url, true);

  
  if (req.url.startsWith("/signUp")) {
    const { name, email, password, mobileNo } = query;

    if (!isRequired(name, email, password, mobileNo))
      return res.end("all fields are required");

    if (!isValidName(name))
      return res.end("name should be at least 3 characters");

    if (!isValidEmail(email))
      return res.end("email should be valid");

    if (!isValidPassword(password))
      return res.end("password should be at least 6 characters");

    if (!isValidMobile(mobileNo))
      return res.end("enter a valid 10 digit mobile number");

    if (db.some((u) => u.email === email))
      return res.end("email already registered");

    const user = { name, email, password, mobileNo };
    db.push(user);

    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "signup successful", user }));
  }

  else if (req.url.startsWith("/login")) {
    const { email, password } = query;

    if (!isRequired(email, password))
      return res.end("all fields required");

    if (!isValidEmail(email))
      return res.end("email should be valid");

    if (!isValidPassword(password))
      return res.end("password should be at least 6 characters");

    const user = db.find((u) => u.email === email);
    if (!user) return res.end("user not found");

    if (user.password !== password)
      return res.end("please enter correct password");

    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ message: "login successful", user }));
  }
  else if(req.url.startsWith("/getAllUser")){
    if(db.length===0){
      return res.end("user not found")
    }
    return res.end(JSON.stringify({
      message:"Data found successfully",
      data:db
    }))
  }

  res.end("route not found");
});

server.listen(3000, () => {
  console.log("server is listening on port 3000");
});
