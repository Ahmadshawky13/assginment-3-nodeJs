// const fs = require("node:fs");

// const readStream = fs.createReadStream ("./big.txt",{
//     highWaterMark:  26,
//     encoding:"utf-8"
// })
// readStream.on("ready",() =>{
//     console.log("file is ready")
// })
// readStream.on("open",() =>{
//     console.log("file is opened")
// })
// readStream.on("data",(chunk) =>{
//     console.log("chunked")
//     console.log(chunk)
// })
// readStream.on("end",() =>{
//     console.log("file is Ended")
// })


  
// -------------------------------------------------------

// const fs = require("fs");

//  const readStream = fs.createReadStream("./big.txt");
//   const writeStream = fs.createWriteStream("./dest.txt");
 

//   readStream.on("data", (chunk) => {
//     writeStream.write(chunk);
//     console.log("copied")
//     console.log(chunk)
//   });

//   readStream.on("end", () => {
//     writeStream.end();
//     console.log("File is Ended");
//   });

  
// -------------------------------------------------------


// const fs = require("fs");

//  const readStream = fs.createReadStream("./big.txt",{
//     highWaterMark:3
//  });
//   const writeStream = fs.createWriteStream("./dest.txt",{
//     highWaterMark:3
//   });
 
//   readStream.pipe(writeStream)
  
  
//   readStream.on("data", (chunk) => {
//     writeStream.write(chunk);
//     console.log("copied")
//     console.log(chunk)
//   });

//   readStream.on("end", () => {
//     writeStream.end();
//     console.log("File is Ended");
//   });

// -------------------------------------------------------


const fs = require("node:fs");
const http = require("node:http");
const users = JSON.parse(
  fs.readFileSync("./users.json", { encoding: "utf-8" })
);

const server = http.createServer((req, res) => {
  let { url, method } = req;

  if (url == "/get-all-users" && method == "GET") {
    res.write(JSON.stringify(users));
    console.log(users);
    res.end();
  } else if (url == "/add-new-user" && method == "POST") {
    let data = "";

    req.on("data", (chunk) => {
      console.log(JSON.parse(chunk));
      data += chunk;
    });
    req.on("end", () => {
      userData = JSON.parse(data);
      console.log({ userData });

      let { email } = userData;

      const newUser = users.find((user) => user.email === email);

      if (newUser) {
        res.write("Email already exist");
        res.end();

        return;
      }
      users.push(userData);
      res.write("User added successfully");
        res.write(JSON.stringify(users));
      fs.writeFileSync("./users.json", JSON.stringify(users));
      res.end();
    });
  } else if (url == "/update-user" && method == "PATCH") {
    let data;
    req.on("data", (chunk) => {
      data = JSON.parse(chunk);
    });
    req.on("end", () => {
      let userData = users.find((user) => user.id == data.id);
      if (userData) {
        userData.name = data.name;
        userData.email = data.email;
        fs.writeFileSync("users.json", JSON.stringify(users));
        res.write(JSON.stringify(users));
        res.write("User data updated successfully");
        res.end();
        return;
      } else {
        res.write("User ID not found");
        res.end();
        return;
      }
    });
  } else if (url == "/delete-user" && method == "DELETE") {
    let id;
    req.on("data", (chunk) => {
      data = JSON.parse(chunk);
      id = data.id;
    });

    req.on("end", () => {
      const userIndex = users.findIndex((user) => user.id == id);

      console.log({ userIndex });
      if (userIndex == -1) {
        res.write("User ID not found");
        res.end();
        return;
      } else {
        users.splice(userIndex, 1);
        fs.writeFileSync("./users.json", JSON.stringify(users));
        res.write(JSON.stringify(users));
        res.write("n/User deleted successfully");
        res.end();
        return;
      }
    });
  } else if (url == "/get-user-byId" && method == "POST") {
    let id;
    req.on("data", (chunk) => {
      data = chunk;
      id = JSON.parse(data).id;
    });
    req.on("end", () => {
      let userData = users.find((user) => user.id == id);
      if (userData) {
        res.write(JSON.stringify(userData));
        res.end();
        return;
      } else {
        res.write("user not found");
        res.end();
        return;
      }
    });
  }
});

server.listen(3000, () => {
  console.log("server is running on port 3000");
});
