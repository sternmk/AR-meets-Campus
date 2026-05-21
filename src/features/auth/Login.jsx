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
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
} from "@chakra-ui/react";
import { doSignInWithEmailAndPassword, doPasswordReset } from "../ui/auth";

export default function Login({ onLoginSuccess, onClose }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const { isOpen, onOpen, onClose: onModalClose } = useDisclosure();
  const toast = useToast();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isSigningIn) {
      setIsSigningIn(true);
      setErrorMessage("");

      try {
        await doSignInWithEmailAndPassword(email, password);
        toast({
          title: "Login erfolgreich",
          description: "Willkommen zurück!",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        if (onLoginSuccess) {
          onLoginSuccess();
        }
        if (onClose) {
          onClose();
        }
      } catch (error) {
        setErrorMessage(error.message);
        toast({
          title: "Login fehlgeschlagen",
          description: error.message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        setIsSigningIn(false);
      }
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
      toast({
        title: "E-Mail erforderlich",
        description: "Bitte geben Sie Ihre E-Mail-Adresse ein.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setIsResettingPassword(true);
    try {
      await doPasswordReset(resetEmail);
      toast({
        title: "Passwort-Reset E-Mail gesendet",
        description: "Überprüfen Sie Ihren E-Mail-Posteingang.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      setResetEmail("");
      onModalClose();
    } catch (error) {
      toast({
        title: "Fehler beim Passwort-Reset",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsResettingPassword(false);
    }
  };

  return (
    <Box maxW="md" mx="auto" p={6}>
      <VStack spacing={6} align="stretch">
        <Heading size="lg" textAlign="center">
          Login
        </Heading>

        <form onSubmit={onSubmit}>
          <VStack spacing={4}>
            <FormControl isRequired>
              <FormLabel>E-mail</FormLabel>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="deine.email@example.com"
                disabled={isSigningIn}
              />
            </FormControl>

            <FormControl isRequired>
              <FormLabel>Passwort</FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isSigningIn}
              />
              <Text fontSize="sm" mt={2} textAlign="right">
                <Button
                  variant="link"
                  colorScheme="blue"
                  size="sm"
                  onClick={onOpen}
                >
                  Passwort vergessen?
                </Button>
              </Text>
            </FormControl>

            {errorMessage && (
              <Text color="red.500" fontSize="sm">
                {errorMessage}
              </Text>
            )}

            <Button
              type="submit"
              colorScheme="red"
              _hover={{
                bg: "#b71c1c",
                boxShadow: "0 6px 16px rgba(211, 47, 47, 0.6)",
              }}
              _active={{
                bg: "#9a0007",
              }}
              width="full"
              isLoading={isSigningIn}
              loadingText="Login läuft..."
            >
              anmelden
            </Button>
          </VStack>
        </form>
      </VStack>

      <Modal isOpen={isOpen} onClose={onModalClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Passwort zurücksetzen</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4}>
              <Text>
                Geben Sie Ihre E-Mail-Adresse ein, um einen Link zum
                Zurücksetzen des Passworts zu erhalten.
              </Text>
              <FormControl isRequired>
                <FormLabel>E-Mail-Adresse</FormLabel>
                <Input
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="deine.email@example.com"
                  disabled={isResettingPassword}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="ghost"
              mr={3}
              onClick={onModalClose}
              disabled={isResettingPassword}
            >
              Abbrechen
            </Button>
            <Button
              colorScheme="blue"
              onClick={handlePasswordReset}
              isLoading={isResettingPassword}
              loadingText="Wird gesendet..."
            >
              Senden
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
}
