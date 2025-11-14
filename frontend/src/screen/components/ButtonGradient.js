import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View, TouchableOpacity, TextInput, Text, Button, Image, Switch } from "react-native";
import { Ionicons } from '@expo/vector-icons';


export default function ButtonGradient({ text, onPress, width = 150, marginTop = 50,icon, color1 ="#F78DA7", color2="#8ED1FC" }) {
    return (
        <TouchableOpacity style={[styles.container, { width, marginTop }]} onPress={onPress}>
            <LinearGradient
                colors={[color1, color2]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
            >
                <Ionicons name={icon} size={24} color="white" />
                <Text style={styles.text}>{text}</Text>
            </LinearGradient>
        </TouchableOpacity>
        
    )
}

const styles = StyleSheet.create({
    container: {
        alignItems: "center",
    },
    text: {
        fontSize: 14,
        color: "#ffff",
        fontWeight: "bold",
        paddingLeft:5

    }, button: {
        width: "100%",
        height: 50,
        borderRadius: 25,
        padding: 10,
        flexDirection: 'row',
        alignItems: "center",
        justifyContent: "center"
    }
});