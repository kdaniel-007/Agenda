const mongoose = require('mongoose');

const InvitedProject= new mongoose.Schema({
    uidFirebase:{type: String, required:true},
    nameUserOwner:{type: String, required:true}, //Quien lo invito su nombre o correo
    titleOwner:{type: String},
    state:{type: Boolean, default:false},
    description:{type: String},
    idEvent:{type: Number,required:true},
});

module.exports = mongoose.model('invitedproject', InvitedProject);