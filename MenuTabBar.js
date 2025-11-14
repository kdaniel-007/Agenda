import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import CalendarScreen from "./frontend/src/screen/Home";
import Settings from "./frontend/src/screen/Settings";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemeContext } from "./frontend/src/context/ThemeContext";

import { useContext } from "react";
import { TasksScreen } from "./frontend/src/screen/TasksScreen";

const Tab = createBottomTabNavigator();

const CalendarButton = ({ children, onPress }) => (
  <TouchableOpacity
    style={{
      top: -30,
      justifyContent: "center",
      alignItems: "center",
      ...styles.shadow,
    }}
    onPress={onPress}
  >
    <LinearGradient
      colors={["#F78DA7", "#8ED1FC"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {children}
    </LinearGradient>
  </TouchableOpacity>
);

const MenuTabBar = () => {
  const { darkmode } = useContext(ThemeContext);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          position: "absolute",
          bottom: 25,
          left: 20,
          right: 20,
          elevation: 0,
          backgroundColor: darkmode ? "#fff" : "#f0efefff",
          borderRadius: 15,
          height: 60,
          ...styles.shadow,
        },
      }}
    >
      <Tab.Screen
        name="Tareas"
        component={TasksScreen}   
        options={{
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                top: 10,
              }}
            >
              <Image
                source={require("./assets/lista.png")}
                resizeMode="contain"
                style={{
                  width: 25,
                  height: 25,
                  tintColor: focused ? "#F78DA7" : "",
                }}
              />
              <Text style={{ fontSize: 10 }}>Tareas</Text>
            </View>
          ),
        }}
      />

      <Tab.Screen
        name="Calendario"
        component={CalendarScreen}
        options={{
          tabBarIcon: () => (
            <Image
              source={require("./assets/event-time.png")}
              resizeMode="contain"
              style={{
                width: 30,
                height: 30,
              }}
            />
          ),
          tabBarButton: (props) => <CalendarButton {...props} />,
        }}
      />

      <Tab.Screen
        name="Configuracion"
        component={Settings}
        options={{
          tabBarIcon: ({ focused }) => (
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                top: 10,
              }}
            >
              <Image
                source={require("./assets/settings.png")}
                resizeMode="contain"
                style={{
                  width: 25,
                  height: 25,
                  tintColor: focused ? "#F78DA7" : "black",
                }}
              />
              <Text style={{ fontSize: 10 }}>Config</Text>
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  shadow: {
    shadowColor: "#F78DA7",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.5,
    elevation: 5,
  },
});

export default MenuTabBar;
