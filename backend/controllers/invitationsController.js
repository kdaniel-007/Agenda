
const InvitedProjects = require("../models/InvitedProjects");
const UserLogged = require("../models/UserLogged");
const Event = require("../models/Events")


const CreateInvitation = async (req, res) => {
    try {
        const { uidFirebase, nameUserOwner, titleOwner, state, description, idEvent } = req.body
        const UserExisted = await UserLogged.findOne({ uidFirebase });
        const EventExisted = await Event.findOne({ idEvent });
        if (UserExisted && EventExisted) {
            const newInvitation = new InvitedProjects({ uidFirebase, nameUserOwner, titleOwner, state, description, idEvent })
            await newInvitation.save();
            return res.status(201).json({
                mensaje: "Solicitud enviada"
            })
        } else {
            return res.status(400).json({ mensaje: "Algo fallo al enviar la solicitud" })

        }
    } catch (error) {
        console.log(error);
        res.status(500).json({
            mensaje: "Error en el servidor (backend)",
            error: error.message
        })
    }
}

const getInvitation = async (req, res) => {
    const { uidFirebase } = req.params;
    try {
        const result = await InvitedProjects.find({ uidFirebase: uidFirebase, state: false })
        res.json(result)
    } catch (error) {
        console.log(error);
        res.status(500).json({
            mensaje: "Error en el servidor (backend)",
            error: error.message
        })
    }
}

const ResolveInvitation = async (req, res) => {
    const { id } = req.params
    const { flag } = req.body
    let state = false
    if (flag == true) { //aceptarla
        state = true
        console.log("entro aqui")
    }
    try {
        const invitacion = await InvitedProjects.findByIdAndUpdate(id, { state }, { new: true })
        if (!invitacion) {
            return res.status(404).json({ message: "Invitacion no encontrada" })
        } else {
            res.status(200).json(invitacion)
        }
    } catch (error) {
        console.log(error);
        res.status(500).json({
            mensaje: "Error en el servidor (backend)",
            error: error.message
        })
    }
}
module.exports = { CreateInvitation, getInvitation, ResolveInvitation }