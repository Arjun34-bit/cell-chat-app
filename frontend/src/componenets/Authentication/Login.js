import React from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  InputGroup,
  InputRightElement,
  ScaleFade,
  Tooltip,
  useDisclosure,
  VStack,
} from "@chakra-ui/react";
import { useState } from "react";
import { useToast } from "@chakra-ui/react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import LoginviaOTP from "../miscelleneous/LoginviaOTP";

function Login({ history }) {
  const { isOpen, isClose, onToggle } = useDisclosure();
  const [phone, setPhone] = useState();
  const [password, setPassword] = useState();
  const [show, setShow] = useState();
  const [loading, setLoading] = useState();
  const navigate = useNavigate();
  const [toastShown, setToastShown] = useState();
  const toast = useToast();

  const handleClick = () => setShow(!show);

  const submitHandler = async () => {
    setLoading(true);
    if (!phone || !password) {
      if (!toastShown) {
        toast({
          title: "Please fill all Fields",
          status: "warning",
          duration: 5000,
          position: "bottom",
          isClosable: true,
        });
      }
      setToastShown(true);
      setLoading(false);
      return;
    }
    setToastShown(false);

    try {
      const config = {
        headers: {
          "Content-type": "application/json",
        },
      };

      const { data } = await axios.post(
        "api/users/login",
        { phone, password },
        config
      );

      toast({
        title: "Login Successful, You Will Be Remembered",
        status: "success",
        duration: 4000,
        position: "bottom",
        isClosable: true,
      });
      localStorage.setItem("userInfo", JSON.stringify(data));
      navigate("/chats");
      setLoading(false);
      return;
    } catch (error) {
      toast({
        title: "Failure in Login",
        description: error.response.data.message,
        status: "error",
        duration: 1500,
        isClosable: true,
        position: "bottom-left",
      });
      setLoading(false);
      return;
    }
  };

  return (
    <VStack spacing={4} fontFamily={"Inter"}>
      <FormControl id="phone" isRequired>
        <FormLabel fontSize="13px" mb={1}>Contact number</FormLabel>
        <Input
          placeholder="Enter your contact number"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          h="48px"
          borderRadius="10px"
          borderColor="#CBD5E1"
        ></Input>
      </FormControl>

      <FormControl id="password" isRequired>
        <FormLabel fontSize="13px" mb={1}>Password</FormLabel>
        <InputGroup>
          <Input
            type={show ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            h="48px"
            borderRadius="10px"
            borderColor="#CBD5E1"
          ></Input>
          <InputRightElement width={"4.5rem"} h="48px">
            <Button h="32px" size={"sm"} variant="ghost" onClick={handleClick}>
              {show ? "Hide" : "Show"}
            </Button>
          </InputRightElement>
        </InputGroup>
      </FormControl>

      <Button
        h="48px"
        fontWeight="700"
        colorScheme="brand"
        width={"100%"}
        mt={2}
        onClick={submitHandler}
        isLoading={loading}
      >
        Login
      </Button>

      <Button
        variant="outline"
        borderColor="#CBD5E1"
        h="48px"
        width="100%"
        onClick={() => {
          setPhone(1234567890);
          setPassword("guest@10");
        }}
      >
        Try the Guest Mode
      </Button>
      <Box textAlign="center" fontSize="12px" color="#94A3B8" fontWeight="600">
        OR
      </Box>
      <Tooltip label="working-on-it">
        {/* <ScaleFade initialScale={0.9} in={isOpen}> */}
        <LoginviaOTP>
          <Button variant="ghost" color="#4338CA" width="100%" h="44px">
            Login via OTP
          </Button>
        </LoginviaOTP>
        {/* </ScaleFade> */}
      </Tooltip>
    </VStack>
  );
}

export default Login;
