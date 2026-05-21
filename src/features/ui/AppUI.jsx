import { useState, useRef, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Box as ThreeBox, Sphere } from "@react-three/drei";
import { XR, createXRStore } from "@react-three/xr";
import ARScene from "../ar_scene/ARscene";
import GLBModel from "../ar_scene/models/GLBModel";
import {
  Box,
  VStack,
  HStack,
  Card,
  CardBody,
  Text,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  useDisclosure,
  IconButton,
  Heading,
  Button,
  Badge,
  scaleFadeConfig,
} from "@chakra-ui/react";
import { FiMenu, FiArrowUp, FiArrowDown, FiPlus, FiUser } from "react-icons/fi";
import { useAuth } from "../../contexts/AuthContext";
import Login from "../auth/Login";
import Register from "../auth/Register";
import UserProfile from "../profile/UserProfile";
import { ScreenshotCapture } from "./ScreenshotCapture";
import { PlaceholderObject } from "./PlaceholderObject";

// ============================================================================
// 3D MODEL COMPONENTS - Uses GLB/glTF models loaded with useGLTF
// ============================================================================
// Note: Place your .glb files in the public/models/ directory
// Example structure:
// public/
//   ├─ models/
//      ├─ chair.glb
//      └─ plant.glb

// ============================================================================
// MAIN APP COMPONENT - Campus mit Kuss UI Application
// ============================================================================

// Create XR store outside component to persist across renders
const store = createXRStore();

export default function App() {
  // ---- AUTH STATE ----
  const { currentUser, userLoggedIn } = useAuth();

  // ---- DRAWER STATES ----
  // Controls visibility of left navigation drawer and 3D model viewer drawer
  const {
    isOpen: isNavOpen,
    onOpen: onNavOpen,
    onClose: onNavClose,
  } = useDisclosure();
  const {
    isOpen: isModelOpen,
    onOpen: onModelOpen,
    onClose: onModelClose,
  } = useDisclosure();
  const {
    isOpen: isLoginOpen,
    onOpen: onLoginOpen,
    onClose: onLoginClose,
  } = useDisclosure();
  const {
    isOpen: isRegisterOpen,
    onOpen: onRegister,
    onClose: onRegisterClose,
  } = useDisclosure();
  const {
    isOpen: isProfileOpen,
    onOpen: onProfileOpen,
    onClose: onProfileClose,
  } = useDisclosure();

  // ---- AR STATE ----
  // AR support detection and error handling
  const [arSupported, setArSupported] = useState(null);
  const [arError, setArError] = useState("");
  const [showAR, setShowAR] = useState(false);
  const [enterARRequested, setEnterARRequested] = useState(false);

  // Check WebXR support on mount
  useEffect(() => {
    const xr = navigator.xr;
    if (xr && typeof xr.isSessionSupported === "function") {
      xr.isSessionSupported("immersive-ar")
        .then((supported) => {
          setArSupported(supported);
          if (!supported) {
            setArError("AR wird auf diesem Gerät nicht unterstützt");
          }
        })
        .catch((err) => {
          setArSupported(false);
          setArError(
            "WebXR nicht verfügbar: " +
              (err instanceof Error ? err.message : String(err)),
          );
        });
    } else {
      setArSupported(false);
      setArError("Dein Browser unterstützt kein WebXR");
    }
  }, []);

  // Start AR session after Canvas is rendered
  useEffect(() => {
    if (enterARRequested && showAR) {
      const startAR = async () => {
        try {
          await store.enterAR({
            requiredFeatures: ["hit-test"],
            optionalFeatures: ["dom-overlay"],
            domOverlay: { root: document.body },
          });
          setEnterARRequested(false);
        } catch (error) {
          console.error("AR-Start fehlgeschlagen:", error);
          setArError(
            "AR konnte nicht gestartet werden: " +
              (error instanceof Error ? error.message : String(error)),
          );
          setShowAR(false);
          setEnterARRequested(false);
        }
      };
      // Small delay to ensure Canvas is mounted
      const timer = setTimeout(startAR, 100);
      return () => clearTimeout(timer);
    }
  }, [enterARRequested, showAR]);

  // ---- STATE MANAGEMENT ----
  // Tracks upvote counts for each suggestion and selected model for 3D preview
  const [upvotes, setUpvotes] = useState({});
  const [selectedModel, setSelectedModel] = useState(null);
  const [nearbySuggestions, setNearbySuggestions] = useState([]);

  // Load saved scenes from localStorage on mount
  useEffect(() => {
    const loadSavedScenes = () => {
      try {
        const drafts = JSON.parse(localStorage.getItem("sceneDrafts")) || [];
        const suggestions = drafts.map((draft, index) => ({
          id: `draft-${index}`,
          title: draft.title || `Szene ${index + 1}`,
          description:
            draft.description ||
            `${draft.objects?.length || 0} Objekte - Erstellt am ${new Date(draft.createdAt).toLocaleDateString()}`,
          votes: 0,
          modelType: draft.objects?.[0]?.type || "chair",
          sceneData: draft.objects, // Store scene data for later use
        }));

        // Add default suggestions if no saved scenes
        if (suggestions.length === 0) {
          setNearbySuggestions([
            {
              id: 1,
              title: "Sessel in der Mensa",
              description:
                "Dieser Sessel hat mir absolut in der Ecke der Mensa gefehlt. Schau dir an, wie gut er in die Umgebung passt.",
              votes: 5,
              modelType: "chair",
            },
            {
              id: 2,
              title: "Grüne Pflanze",
              description:
                "Die Stelle sah so kahl aus. Ich glaube die Pflanze bringt Pepp in die Bude.",
              votes: 3,
              modelType: "plant",
            },
            {
              id: 3,
              title: "Sessel in der Bibliothek",
              description:
                "Wieso gibt es eigentlich keine gemütlichen Sessel in der Bibliothek? Hier...",
              votes: 7,
              modelType: "chair",
            },
          ]);
        } else {
          setNearbySuggestions(suggestions);
        }
      } catch (error) {
        console.error("Error loading saved scenes:", error);
        // Fallback to default suggestions
        setNearbySuggestions([
          {
            id: 1,
            title: "Sessel in der Mensa",
            description:
              "Dieser Sessel hat mir absolut in der Ecke der Mensa gefehlt. Schau dir an, wie gut er in die Umgebung passt.",
            votes: 5,
            modelType: "chair",
          },
        ]);
      }
    };

    loadSavedScenes();

    // Listen for scene save events
    const handleSceneSaved = () => {
      loadSavedScenes();
    };

    window.addEventListener("sceneSaved", handleSceneSaved);

    return () => {
      window.removeEventListener("sceneSaved", handleSceneSaved);
    };
  }, []);

  // ---- SAMPLE DATA - POPULAR SUGGESTIONS ----
  // Array of trending/featured items across the campus
  const popularSuggestions = [
    {
      id: 4,
      title: "Premium Sessel",
      description: "Premium Sessel für Premium Studierende!",
      votes: 2,
      featured: true,
      modelType: "chair",
    },
    {
      id: 5,
      title: "Deco Pflanze",
      description:
        "Grün, grün, grün sind alle meine Kleider! Grün, grün, grün, ist alles was ich hab! Sieh, wie gut ...",
      votes: 9,
      featured: false,
      modelType: "plant",
    },
  ];

  // ---- EVENT HANDLER - UPVOTE ----
  // Increments the vote count for a specific suggestion
  const handleUpvote = (id) => {
    setUpvotes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  // ---- EVENT HANDLER - DOWNVOTE ----
  // Decrements the vote count
  const handleDownvote = (id) => {
    setUpvotes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) - 1,
    }));
  };

  // ---- EVENT HANDLER - VIEW 3D MODEL ----
  // Sets selected model and opens the 3D viewer drawer
  const handleView3D = (item) => {
    setSelectedModel(item);
    onModelOpen();
  };

  // ---- EVENT HANDLER - LOGIN ----
  // Handles user login process
  const handleLogin = () => {
    onNavClose();
    onLoginOpen();
  };

  const handleLoginSuccess = () => {
    console.log("User successfully logged in");
  };

  // ---- EVENT HANDLER - REGISTER ----
  // Handles user registration process
  const handleRegister = () => {
    onNavClose();
    onRegister();
  };
  const handleRegisterSuccess = () => {
    console.log("User successfully registered");
  };

  // ---- EVENT HANDLER - PROFILE ----
  // Handles user profile view
  const handleProfile = () => {
    onNavClose();
    onProfileOpen();
  };

  // ---- EVENT HANDLER - LOAD AR SCENE ----
  // Loads a saved scene and enters AR mode
  const [initialSceneData, setInitialSceneData] = useState(null);

  const handleLoadARScene = (sceneData) => {
    setInitialSceneData(sceneData);
    setShowAR(true);
    setEnterARRequested(true);
  };

  // ---- EVENT HANDLER - ENTER AR ----
  // Initiates AR session - Canvas wird zuerst gerendert, dann wird AR gestartet
  const handleEnterAR = () => {
    setInitialSceneData(null); // Clear any loaded scene
    setShowAR(true); // Render Canvas first
    setEnterARRequested(true); // Then start AR in useEffect
  };

  // ---- REUSABLE COMPONENT - SUGGESTION CARD ----
  // Displays a single suggestion with title, description, image, and upvote button
  // Clickable to open full 3D preview
  const SuggestionCard = ({ item, featured }) => (
    <Card
      bg="white"
      borderRadius="md"
      shadow="sm"
      mb={4}
      _hover={{ shadow: "md" }}
      transition="all 0.2s"
      cursor="pointer"
      onClick={() => handleView3D(item)}
    >
      <CardBody p={4}>
        {/* Image placeholder - displays emoji icon based on model type */}
        <Box
          w="full"
          h="140px"
          bg="linear-gradient(135deg, #e0b0d0 0%, #d4a5a5 100%)"
          borderRadius="sm"
          mb={3}
          display="flex"
          alignItems="center"
          justifyContent="center"
          color="white"
          fontSize="sm"
          fontWeight="bold"
        >
          {item.modelType === "chair" ? "🪑 Chair" : "🌿 Plant"}
        </Box>

        {/* Card content - title, description, and voting */}
        <VStack align="start" spacing={2} w="full">
          {/* Title section with featured indicator */}
          <HStack justify="space-between" w="full">
            <Heading size="sm" color="#333">
              {item.title}
            </Heading>
          </HStack>

          {/* Description text */}
          <Text fontSize="xs" color="#666" lineHeight="1.4">
            {item.description}
          </Text>

          {/* Upvote buttons - displays current vote count */}
          <HStack spacing={2} align="center">
            {/* Upvotes */}
            <FiArrowUp
              cursor="pointer"
              color="#2b8a3e"
              onClick={(e) => {
                e.stopPropagation();
                handleUpvote(item.id);
              }}
            />

            <Text fontWeight="bold">
              {item.votes + (upvotes[item.id] || 0)}
            </Text>

            {/* Downvotes */}
            <FiArrowDown
              cursor="pointer"
              color="#c44"
              onClick={(e) => {
                e.stopPropagation();
                handleDownvote(item.id);
              }}
            />
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );

  // ============================================================================
  // RENDER - MAIN UI LAYOUT
  // ============================================================================

  return (
    <Box w="100%" h="100vh" bg="#f5f5f5" display="flex" flexDirection="column">
      {/* AR Scene - Full Screen */}
      {showAR && (
        <ARScene
          store={store}
          initialSceneData={initialSceneData}
          onExitAR={() => {
            setShowAR(false);
            setEnterARRequested(false);
            setInitialSceneData(null);
          }}
        />
      )}

      {/* Overlay Content - Hidden when AR is active */}
      {!showAR && (
        <Box
          w="100%"
          h="100%"
          display="flex"
          flexDirection="column"
          overflowY="auto"
          bg="rgba(245, 245, 245, 1)"
        >
          {/* ========== HEADER ========== */}
          {/* Sticky header with gradient background, status bar, and navigation */}
          <Box
            bg="linear-gradient(135deg, #d4a5a5 0%, #c99999 100%)"
            py={4}
            px={4}
            position="sticky"
            top="0"
            zIndex={10}
            boxShadow="0 2px 4px rgba(0,0,0,0.1)"
          >
            <VStack align="start" spacing={0}>
              {/* Logo and hamburger menu */}
              <HStack justify="space-between" w="full">
                <Heading
                  size="lg"
                  color="#333"
                  fontWeight="bold"
                  letterSpacing="wide"
                >
                  Campus mit Kuss
                </Heading>
                <HStack spacing={2}>
                  {userLoggedIn && (
                    <IconButton
                      icon={<FiUser />}
                      variant="ghost"
                      onClick={handleProfile}
                      color="#333"
                      size="lg"
                      _hover={{ bg: "rgba(255,255,255,0.2)" }}
                      aria-label="Profil"
                    />
                  )}
                  <IconButton
                    icon={<FiMenu />}
                    variant="ghost"
                    onClick={onNavOpen}
                    color="#333"
                    size="lg"
                    _hover={{ bg: "rgba(255,255,255,0.2)" }}
                  />
                </HStack>
              </HStack>
            </VStack>
          </Box>

          {/* ========== MAIN CONTENT AREA ========== */}
          {/* Scrollable area containing all suggestion cards */}
          <Box px={4} py={6}>
            {/* ----- NEARBY SUGGESTIONS SECTION ----- */}
            {/* Shows suggestions from locations near the user */}
            <VStack align="start" spacing={3} mb={8}>
              <Heading size="md" color="#333" fontWeight="bold">
                Vorschläge in der Nähe
              </Heading>
              {nearbySuggestions.map((item) => (
                <SuggestionCard key={item.id} item={item} featured={false} />
              ))}
            </VStack>

            {/* ----- POPULAR SUGGESTIONS SECTION ----- */}
            {/* Shows trending/featured items across campus */}
            <VStack align="start" spacing={3}>
              <Heading size="md" color="#333" fontWeight="bold">
                Beliebte Vorschläge
              </Heading>
              {popularSuggestions.map((item) => (
                <SuggestionCard
                  key={item.id}
                  item={item}
                  featured={item.featured}
                />
              ))}
            </VStack>
          </Box>

          {/* ========== right NAVIGATION DRAWER ========== */}
          {/* Slide-out menu with user's creations and settings */}
          <Drawer isOpen={isNavOpen} placement="right" onClose={onNavClose}>
            <DrawerOverlay />
            <DrawerContent>
              <DrawerCloseButton />
              <DrawerHeader borderBottomWidth="1px">
                Navigation
                {userLoggedIn && (
                  <Badge ml={2} colorScheme="green" fontSize="xs">
                    Angemeldet
                  </Badge>
                )}
              </DrawerHeader>
              <DrawerBody>
                <VStack align="start" spacing={4} pt={4}>
                  {/* Zeige unterschiedliche Optionen basierend auf Login-Status */}
                  {userLoggedIn ? (
                    // Eingeloggte Benutzer sehen:
                    <>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                        leftIcon={<FiUser />}
                        onClick={handleProfile}
                      >
                        Mein Profil
                      </Button>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                      >
                        Meine Kreationen
                      </Button>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                      >
                        Einstellungen
                      </Button>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Sollen alle gespeicherten AR-Szenen wirklich gelöscht werden? Dies kann nicht rückgängig gemacht werden.",
                            )
                          ) {
                            localStorage.removeItem("sceneDrafts");
                            // Reload the page to update the UI
                            window.location.reload();
                          }
                        }}
                        color="red.600"
                      >
                        AR-Szenen löschen
                      </Button>
                    </>
                  ) : (
                    // Nicht eingeloggte Benutzer sehen:
                    <>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                        onClick={handleLogin}
                      >
                        Anmeldung
                      </Button>
                      <Button
                        w="full"
                        variant="ghost"
                        justifyContent="start"
                        fontSize="md"
                        onClick={handleRegister}
                      >
                        Registrierung
                      </Button>
                    </>
                  )}
                </VStack>
              </DrawerBody>
            </DrawerContent>
          </Drawer>

          {/* ========== 3D MODEL VIEWER DRAWER ========== */}
          {/* Full-screen drawer showing interactive 3D preview and details of selected item */}
          <Drawer
            isOpen={isModelOpen}
            placement="right"
            onClose={onModelClose}
            size="full"
          >
            <DrawerOverlay />
            <DrawerContent bg="white">
              <DrawerCloseButton />
              <DrawerHeader borderBottomWidth="1px">
                {selectedModel && selectedModel.title} - 3D Preview
              </DrawerHeader>
              <DrawerBody p={0}>
                {selectedModel && (
                  <VStack h="100%" spacing={0}>
                    {/* ----- 3D CANVAS SECTION (70% height) ----- */}
                    {/* Interactive 3D viewer with rotating furniture/decoration models */}
                    <Box
                      w="full"
                      h="70%"
                      bg="linear-gradient(135deg, #e0b0d0 0%, #d4a5a5 100%)"
                    >
                      <Canvas camera={{ position: [0, 0, 3], fov: 50 }}>
                        {/* Lighting setup for 3D scene */}
                        <ambientLight intensity={0.6} />
                        <directionalLight
                          position={[5, 5, 5]}
                          intensity={0.8}
                        />
                        <pointLight position={[-5, 5, 5]} intensity={0.4} />

                        {/* Render 3D model based on type */}
                        {selectedModel.modelType === "chair" && (
                          <GLBModel
                            modelPath="/models/Stuhl.glb"
                            animation="rotate"
                            scale={1}
                          />
                        )}
                        {selectedModel.modelType === "plant" && (
                          <GLBModel
                            modelPath="/models/TopfPflanzeEins.glb"
                            animation="float"
                            scale={1}
                          />
                        )}

                        {/* Orbit controls - allows user to rotate/zoom with mouse */}
                        <OrbitControls autoRotate autoRotateSpeed={2} />
                      </Canvas>
                    </Box>

                    {/* ----- INFORMATION SECTION (30% height) ----- */}
                    {/* Details about the selected item and voting controls */}
                    <Box w="full" h="30%" overflowY="auto" p={6}>
                      <VStack align="start" spacing={4}>
                        {/* Title and description */}
                        <Box>
                          <Heading size="md" mb={2}>
                            {selectedModel.title}
                          </Heading>
                          <Text fontSize="sm" color="gray.600">
                            {selectedModel.description}
                          </Text>
                        </Box>

                        {/* Voting section */}
                        <Box w="full">
                          {/* Vote count display */}
                          <HStack justify="space-between" mb={3} align="center">
                            <Text fontWeight="bold">Community Votes</Text>
                            <HStack spacing={3} align="center">
                              <FiArrowUp color="#2b8a3e" />
                              <Text fontWeight="bold">
                                {selectedModel.votes +
                                  (upvotes[selectedModel.id] || 0)}
                              </Text>
                              <FiArrowDown color="#c44" />
                            </HStack>
                          </HStack>
                          {/* Vote button - increments count when clicked */}
                          <Button
                            w="full"
                            leftIcon={<FiArrowUp />}
                            bg="linear-gradient(135deg, #d4a5a5 0%, #c99999 100%)"
                            color="white"
                            onClick={() => {
                              handleUpvote(selectedModel.id);
                            }}
                          >
                            Vote for this creation
                          </Button>

                          {/* Downvote button - decrements count when clicked */}
                          <Button
                            w="full"
                            leftIcon={<FiArrowDown />}
                            bg="linear-gradient(135deg, #d4a5a5 0%, #c99999 100%)"
                            color="white"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownvote(selectedModel.id);
                            }}
                          >
                            Downvote this creation
                          </Button>
                        </Box>

                        {/* Action button - adds item to user's AR room */}
                        {selectedModel?.sceneData && (
                          <Button
                            w="full"
                            bg="#4CAF50"
                            color="white"
                            onClick={() => {
                              onModelClose();
                              handleLoadARScene(selectedModel.sceneData);
                            }}
                            _hover={{ bg: "#45a049" }}
                          >
                            In AR ansehen
                          </Button>
                        )}

                        <Button w="full" variant="outline" colorScheme="red">
                          Add to My Room
                        </Button>
                      </VStack>
                    </Box>
                  </VStack>
                )}
              </DrawerBody>
            </DrawerContent>
          </Drawer>

          {/* ========== FLOATING ACTION BUTTON (FAB) ========== */}
          {/* Fixed position "+" button in bottom-right for entering AR */}
          {arSupported && (
            <Box position="fixed" bottom={8} right={4} zIndex={5}>
              <IconButton
                icon={<FiPlus />}
                size="lg"
                borderRadius="full"
                bg="#d32f2f"
                color="white"
                boxShadow="0 4px 12px rgba(211, 47, 47, 0.4)"
                _hover={{
                  bg: "#b71c1c",
                  boxShadow: "0 6px 16px rgba(211, 47, 47, 0.6)",
                }}
                _active={{
                  bg: "#9a0007",
                }}
                aria-label="Enter AR"
                w="60px"
                h="60px"
                onClick={handleEnterAR}
              />
            </Box>
          )}

          {/* AR Error Display */}
          {arError && (
            <Box
              position="fixed"
              bottom={24}
              left={4}
              right={4}
              bg="rgba(211, 47, 47, 0.9)"
              color="white"
              p={3}
              borderRadius="md"
              zIndex={5}
            >
              <Text fontSize="sm">{arError}</Text>
            </Box>
          )}

          {/* ========== LOGIN DRAWER ========== */}
          {/* Drawer that appears when user clicks Login button */}
          <Drawer
            isOpen={isLoginOpen}
            placement="right"
            onClose={onLoginClose}
            size="md"
          >
            <DrawerOverlay />
            <DrawerContent>
              <DrawerCloseButton />
              <DrawerHeader>Anmeldung</DrawerHeader>
              <DrawerBody>
                <Login
                  onLoginSuccess={handleLoginSuccess}
                  onClose={onLoginClose}
                />
              </DrawerBody>
            </DrawerContent>
          </Drawer>

          {/* ========== REGISTER DRAWER ========== */}
          {/* Drawer that appears when user clicks Register button */}
          <Drawer
            isOpen={isRegisterOpen}
            placement="right"
            onClose={onRegisterClose}
            size="md"
          >
            {" "}
            <DrawerOverlay />
            <DrawerContent>
              <DrawerCloseButton />
              <DrawerHeader>Registrierung</DrawerHeader>
              <DrawerBody>
                <Register
                  onRegisterSuccess={handleRegisterSuccess}
                  onClose={onRegisterClose}
                />
              </DrawerBody>
            </DrawerContent>
          </Drawer>

          {/* ========== PROFILE DRAWER ========== */}
          {/* Drawer that appears when user clicks Profile button */}
          <Drawer
            isOpen={isProfileOpen}
            placement="right"
            onClose={onProfileClose}
            size="md"
          >
            <DrawerOverlay />
            <DrawerContent>
              <DrawerCloseButton />
              <DrawerHeader>Mein Profil</DrawerHeader>
              <DrawerBody>
                <UserProfile onClose={onProfileClose} />
              </DrawerBody>
            </DrawerContent>
          </Drawer>
        </Box>
      )}
    </Box>
  );
}
