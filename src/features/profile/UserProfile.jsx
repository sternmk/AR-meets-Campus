import {
  Box,
  VStack,
  HStack,
  Avatar,
  Text,
  Button,
  Heading,
  Divider,
  useToast,
} from "@chakra-ui/react";
import { useAuth } from "../../contexts/AuthContext";
import { doSignOut } from "../ui/auth";

export default function UserProfile({ onClose }) {
  const { currentUser } = useAuth();
  const toast = useToast();

  const handleSignOut = async () => {
    try {
      await doSignOut();
      toast({
        title: "Erfolgreich abgemeldet",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      if (onClose) {
        onClose();
      }
    } catch (error) {
      toast({
        title: "Fehler beim Abmelden",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <Box p={6}>
      <VStack spacing={6} align="stretch">
        {/* Profil Header */}
        <HStack spacing={4} align="center">
          <Avatar
            size="xl"
            name={currentUser?.email}
            bg="linear-gradient(135deg, #d4a5a5 0%, #c99999 100%)"
            color="white"
          />
          <VStack align="start" spacing={1}>
            <Heading size="md">
              {currentUser?.displayName || "Benutzer"}
            </Heading>
            <Text color="gray.600" fontSize="sm">
              {currentUser?.email}
            </Text>
          </VStack>
        </HStack>

        <Divider />

        {/* Profil Informationen */}
        <VStack align="start" spacing={4}>
          <Box>
            <Text fontWeight="bold" mb={2}>
              Account Details
            </Text>
            <VStack align="start" spacing={2} pl={2}>
              <Text fontSize="sm">
                <strong>UID:</strong> {currentUser?.uid}
              </Text>
              <Text fontSize="sm">
                <strong>Erstellt am:</strong>{" "}
                {currentUser?.metadata?.creationTime}
              </Text>
              <Text fontSize="sm">
                <strong>Letzter Login:</strong>{" "}
                {currentUser?.metadata?.lastSignInTime}
              </Text>
            </VStack>
          </Box>

          <Divider />

          {/* Statistiken */}
          <Box w="full">
            <Text fontWeight="bold" mb={2}>
              Meine Statistiken
            </Text>
            <VStack align="start" spacing={2} pl={2}>
              <Text fontSize="sm">Meine Kreationen: 0</Text>
              <Text fontSize="sm">Erhaltene Votes: 0</Text>
              <Text fontSize="sm">Gegebene Votes: 0</Text>
            </VStack>
          </Box>
        </VStack>

        <Divider />

        {/* Aktionen */}
        <VStack spacing={3}>
          <Button
            w="full"
            variant="outline"
            colorScheme="red"
            onClick={() => {
              /* TODO: Implementiere Profil bearbeiten */
            }}
          >
            Profil bearbeiten
          </Button>
          <Button
            w="full"
            bg="#d32f2f"
            color="white"
            _hover={{
              bg: "#b71c1c",
            }}
            onClick={handleSignOut}
          >
            Abmelden
          </Button>
        </VStack>
      </VStack>
    </Box>
  );
}
