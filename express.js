import express from "express";

// create exress server
const app = express();

// create middleware for handling json object as response
app.use(express.json());

// local database for server
const database = [];

// functions for checking validation

const isRequired = (...fields) => fields.every(Boolean);

const isValidName = (name) => name.trim().length >= 3;

const isValidPassword = (password) => password.length >= 6;

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,3}$/.test(email);

const isValidMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);

// Apis for handling data

app.get("/", (req, res) => {
  res.send("Hello Ji");
});

// Send Data in request query using get ->

// app.get("/signUp", (req, res) => {
//   // extract data from the request object
//   const { username, email, password, mobileNo } = req.query;

//   // check validation for each data

//   // empty check->

//   // if(!username || !email || !password || !mobileNo){
//   //     res.json({
//   //         message: "all fields are required"
//   //     })
//   // }

//   // empty value check ->
//   if (!isRequired(username, email, password, mobileNo)) {
//     return res.json({
//       message: "all fields are required",
//     });
//   }

//   // validate name here->
//   if (!isValidName(username)) {
//     return res.json({
//       message: "name should be at least 3 characters",
//     });
//   }

//   // validate email here ->
//   if (!isValidEmail(email)) {
//     return res.json({
//       message: "email should be valid",
//     });
//   }

//   // validate password here ->
//   if (!isValidPassword(password)) {
//     return res.json({
//       message: "password should be at least 6 characters",
//     });
//   }

//   // validate mobileNo here ->
//   if (!isValidMobile(mobileNo)) {
//     return res.json({
//       message: "enter a valid 10 digit mobile number",
//     });
//   }

//   // check for alraedy existing email->

//   if (database.some((u) => u.email === email)) {
//     return res.json({
//       message: "email already registered",
//     });
//   }

//   const user = { username, email, mobileNo,password };
//   database.push(user);

//   res.json({
//     message: "You are successfully Signed up",
//     data: user,
//   });
// });

 

// Send data in body using post->

app.post("/signUp", (req, res) => {
  // extract data from the request object body->
  //console.log(req.body);
  const { username, email, password, mobileNo } = req.body;

  // empty value check ->
  if (!isRequired(username, email, password, mobileNo)) {
    return res.json({
      message: "all fields are required",
    });
  }

  // validate name here->
  if (!isValidName(username)) {
    return res.json({
      message: "name should be at least 3 characters",
    });
  }

  // validate email here ->
  if (!isValidEmail(email)) {
    return res.json({
      message: "email should be valid",
    });
  }

  // validate password here ->
  if (!isValidPassword(password)) {
    return res.json({
      message: "password should be at least 6 characters",
    });
  }

  // validate mobileNo here ->
  if (!isValidMobile(mobileNo)) {
    return res.json({
      message: "enter a valid 10 digit mobile number",
    });
  }

  // check for alraedy existing email->

  if (database.some((u) => u.email === email)) {
    return res.json({
      message: "email already registered",
    });
  }

  const user = { username, email, mobileNo,password };
  database.push(user);

  res.json({
    message: "You are successfully Signed up",
    data: user,
  });
});

// Login Api ->
app.get("/login", (req, res) => {
  // extract values->
  const { email, password } = req.query;

  // check validation->

  // empty value check ->
  if (!isRequired(email, password)) {
    return res.json({
      message: "all fields required",
    });
  }

  // valid email check ->
  if (!isValidEmail(email)) {
    return res.json({
      message: "email should be valid",
    });
  }

  // valid password check ->
  if (!isValidPassword(password)) {
    return res.json({
      message: "password should be at least 6 characters",
    });
  }

  // find user if already registered with unique email ->
  const user = database.find((u) => u.email === email);

  // check user found or not ->
  if (!user) {
    return res.json({
      message: "user not found",
    });
  }

  // if user found then check for password ->
  if (user.password !== password) {
    return res.json({
      message: "please enter correct password",
    });
  }
  
  // now since all things matched provide login ->
  return res.json({
    message:"User Logged in Successfully",
    data: user
  })
});

// Get All User Api ->
app.get("/getAllUser",(req,res)=>{

    if(database.length===0){
        res.json({
            message:"Data not present yet"
        })
    }
    return res.json({
        message:"All user fetched successfully",
        data:database
    })
})

app.listen(3000, () => {
  console.log("server is listening at port 3000");
});
