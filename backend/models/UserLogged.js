const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema= new mongoose.Schema({
    uidFirebase:{type: String, required:true, unique:true},
    emailUser:{type: String, required:true},
    nameUser:{type: String, required:true},
    image: { type: String} // base64 string
});

module.exports = mongoose.model('UserLogged', UserSchema);