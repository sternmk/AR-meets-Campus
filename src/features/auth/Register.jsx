import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  useToast,
} from "@chakra-ui/react";
import { doCretaeUserWithEmailAndPassword } from "../ui/auth";

export default function Register({ onRegisterSuccess, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const toast = useToast();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isRegistering) {
      setIsRegistering(true);
      setErrorMessage("");
      try {
        await doCretaeUserWithEmailAndPassword(email, password);
        toast({
          title: "Registration successful.",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        onRegisterSuccess();
        onClose();
      } catch (error) {
        setErrorMessage(error.message);
        toast({
          title: "Registration failed.",
          description: error.message,
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      } finally {
        setIsRegistering(false);
      }
    }
  };

  return (
    <Box p={4}>
      <Heading mb={4}>Registrierung</Heading>
      <form onSubmit={onSubmit}>
        <VStack spacing={4}>
          <FormControl id="email" isRequired>
            <FormLabel>E-mail</FormLabel>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormControl>
          <FormControl id="password" isRequired>
            <FormLabel>Passwort</FormLabel>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </FormControl>
          {errorMessage && <Text color="red.500">{errorMessage}</Text>}
          <Button
            type="submit"
            isLoading={isRegistering}
            colorScheme="red"
            _hover={{
              bg: "#b71c1c",
              boxShadow: "0 6px 16px rgba(211, 47, 47, 0.6)",
            }}
            _active={{
              bg: "#9a0007",
            }}
            width="full"
          >
            registrieren
          </Button>
        </VStack>
      </form>
    </Box>
  );
}
