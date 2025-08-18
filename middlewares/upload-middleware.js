const multer = require('multer');
const path = require('path');

const fileFilter = (req,file,cb) =>{
    //To check the extension of the file
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = ['.png' , '.jpg' , '.jpeg' , '.webp']; // List of allowed extensions
    if (!allowed.includes(ext)) {
        return cb( new Error("Only Images Allowed (.jpg , .png , .jpeg , .webp)"),false);
    }
    cb(null , true);
}

const storage = multer.diskStorage({
    destination: (req , file , cb) => {
        cb(null , 'uploads/');
    },
    filename: (req , file , cb) => {
        cb(null , Date.now() + '-' + file.originalname);
    }
});

const MB = 1024 * 1024;

const upload = multer({
    storage,
    fileFilter,
    limits:{fileSize: 3 * MB}
}) 

module.exports = {upload}