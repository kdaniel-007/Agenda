import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import React, { useState, useEffect, useContext } from "react";
import { onAuthStateChanged } from "firebase/auth";
import MenuTabBar from "./MenuTabBar";
import Login from "./frontend/src/screen/Login";
import Register from "./frontend/src/screen/Register";
import VerifyScreen from "./frontend/src/screen/VerifyScreen";
import LoaderScreen from "./frontend/src/screen/Loader";
import { ThemeContext } from "./frontend/src/context/ThemeContext";

import { auth } from "./backend/firebaseFunction/config";
import { ThemeProvider } from "./frontend/src/context/ThemeContext";
import { CalendarioProvider } from "./frontend/src/context/CalendarioContext";

const Stack = createNativeStackNavigator();

function App() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState();
  const { toggleDarkmode } = useContext(ThemeContext);

  //manejar si elusuario esta logueado o no
  const checkDarkMode = async () => {
    const verify = await AsyncStorage.getItem("darkmode");
    if (verify) toggleDarkmode;
  };
  useEffect(() => {
    let flag = true;
    checkDarkMode();

    const minTime = 5000;
    const startTime = Date.now();

    const subscriber = onAuthStateChanged(auth, (user) => {
      if (!flag) return;
      setUser(user);

      const elapsed = Date.now() - startTime;
      const remaining = minTime - elapsed;

      if (remaining > 0) {
        setTimeout(() => {
          if (flag) setInitializing(false);
        }, remaining);
      } else {
        setInitializing(false);
      }
    });

    return () => {
      flag = false;
      subscriber();
    };
  }, []);

  //if(initializing) return null;
  if (initializing) {
    return <LoaderScreen />;
  }
  if (!user) {
    return (
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Register"
          component={Register}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
    //emailVerified, es una propiedad que trae el user gracias a firebase authentication of course
  } else if (!user.emailVerified) {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="VerifyEmail"
          component={VerifyScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MenuTabBar"
          component={MenuTabBar}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    );
  }
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MenuTabBar"
        component={MenuTabBar}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

export default () => {
  return (
    <ThemeProvider>
      <CalendarioProvider>
        <NavigationContainer>
          <App />
          <Toast />
        </NavigationContainer>
      </CalendarioProvider>
    </ThemeProvider>
  );
};
