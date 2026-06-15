


//  audio file lo or deepgram ko de do 

const Busboy = require("busboy");
const Transcription = require("../model/transcription"); 
const transcribeAudio = async (req, res) => {

    console.log(req.headers)

  try {
    const busboy = Busboy({
      headers: req.headers,
    });

    let fileFound = false;

  // busboy.on("file") ek event listener hai.
// Jab bhi client request ke through koi file upload karta hai,
// tab "file" event trigger hota hai aur ye callback function run hota hai.
//
// Busboy file ko ek baar me memory me load nahi karta,
// balki chhote-chhote chunks (stream) me data receive karta hai.
// Isse badi files bhi efficiently handle ho jaati hain aur server ki memory bachti hai.
//
// Jab file detect hoti hai, tab hum us file ke data ko process kar sakte hain.
// Is code me uploaded audio file ko receive karke Deepgram API ko bheja ja raha hai,
// jahan audio ko text (transcription) me convert kiya jaata hai.
    busboy.on("file", async (fieldname, file, info) => {

        console.log(fieldname)
        console.log(file)
        console.log(info)

      fileFound = true;

      const chunks = [];

    
      // file.on("data") ek event listener hai jo file stream se data chunks receive karta hai.
// Jab client se file upload hoti hai, to file stream ke through data aata hai.
// Har baar jab ek naya chunk of data receive hota hai, to "data" event trigger hota hai.
      file.on("data", (chunk) => {
        chunks.push(chunk);
      });

      // file.on("end") ek event listener hai jo file stream ke end hone par trigger hota hai.
// Jab client se file upload complete ho jaati hai, to file stream end ho jata hai.
// Is event me hum collected data chunks ko ek saath combine karte hain (Buffer.concat) aur phir Deepgram API ko call karte hain.

      file.on("end", async () => {
        try {
          const audioBuffer = Buffer.concat(chunks);

          const response = await fetch(
            "https://api.deepgram.com/v1/listen?model=nova-3&smart_format=true",
            {
              method: "POST",
              headers: {
                Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
                "Content-Type": info.mimeType,
              },
              body: audioBuffer,
            }
          );

          const data = await response.json();
   const transcriptText =
            data?.results?.channels?.[0]?.alternatives?.[0]?.transcript || "";
          console.log("Deepgram API Response:", data);
//   Deepgram API se response milne ke baad, hum us response me se transcript nikal kar client ko bhejte hain.
// Deepgram API ke response me transcript usually nested structure me hota hai, isliye hum usme se transcript ko access karne ke liye proper path use karte hain.
  const saved = await Transcription.create({
            userId: req.user.id,       // Reference — sirf _id store ho raha hai
            transcript: transcriptText,
            fileName: info.filename,
          });

          return res.status(200).json({
            success: true,
            transcript:transcriptText ,
             savedId: saved._id,
          });
        } catch (error) {
          return res.status(500).json({
            success: false,
            error: error.message,
          });
        }
      });
    });


        // busboy.on("finish") ek event listener hai jo busboy ke processing complete hone par trigger hota hai.
// Jab client se file upload complete ho jaati hai aur busboy ne saari processing kar li hoti hai, to "finish" event trigger hota hai.
// Is event me hum check karte hain ki koi file upload hui thi ya nahi (fileFound variable ke through).
// Agar file upload nahi hui thi, to hum client ko error response bhejte hain ki audio file required hai.
    busboy.on("finish", () => {
      if (!fileFound) {
        return res.status(400).json({
          success: false,
          message: "Audio file required",
        });
      }
    });

    // req.pipe(busboy) se hum incoming request ko busboy ke through pipe kar dete hain, jisse busboy us request me se file data ko process kar sake.
    req.pipe(busboy);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports =  transcribeAudio ;

/*

const Busboy = require("busboy");
const https = require("https");

const transcribeAudio = async (req, res) => {
  try {
    const busboy = Busboy({
      headers: req.headers,
    });

    let fileFound = false;

    busboy.on("file", (fieldname, file, info) => {
      fileFound = true;

      console.log("Field Name:", fieldname);
      console.log("Mime Type:", info.mimeType);

      const deepgramReq = https.request(
        {
          hostname: "api.deepgram.com",
          path: "/v1/listen?model=nova-3&smart_format=true",
          method: "POST",
          headers: {
            Authorization: `Token ${process.env.DEEPGRAM_API_KEY}`,
            "Content-Type": info.mimeType,
          },
        },
        (deepgramRes) => {
          let responseData = "";

          deepgramRes.on("data", (chunk) => {
            responseData += chunk;
          });

          deepgramRes.on("end", () => {
            try {
              const data = JSON.parse(responseData);

              return res.status(200).json({
                success: true,
                transcript:
                  data?.results?.channels?.[0]?.alternatives?.[0]
                    ?.transcript || "",
                deepgramResponse: data,
              });
            } catch (error) {
              return res.status(500).json({
                success: false,
                error: error.message,
              });
            }
          });
        }
      );

      deepgramReq.on("error", (error) => {
        return res.status(500).json({
          success: false,
          error: error.message,
        });
      });

      // 🔥 Actual Streaming
      file.pipe(deepgramReq);
    });

    busboy.on("finish", () => {
      if (!fileFound) {
        return res.status(400).json({
          success: false,
          message: "Audio file required",
        });
      }
    });

    req.pipe(busboy);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = {
  transcribeAudio,
};
*/