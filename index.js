
definePlugin => ({
  start(api) {
    const React = api.common.React;
    const RN = api.common.ReactNative;
    const nav = api.common.NavigationNative;
    const patcher = api.patcher;
    const storage = api.storage || {};

    if (!React || !RN || !nav) {
      api.logger.error("Rena: required Distra modules were not found.");
      api.toasts.showToast("Rena: required modules not found.");
      return;
    }

    const {
      View,
      Text,
      Image,
      Pressable,
      PanResponder,
      Animated,
      Dimensions
    } = RN;

    // Your new Rena image
    const imageURL =
      "[![IMG-2949.jpg](https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg)](https://postimg.cc/JGKp5SCS)";

    const clamp = (n, min, max) =>
      Math.max(min, Math.min(max, n));

    function Pet() {
      const [pos, setPos] = React.useState({
        x: Number(storage.x) || 12,
        y: Number(storage.y) || 190
      });

      const [hidden, setHidden] =
        React.useState(storage.hidden === true);

      const [menu, setMenu] = React.useState(false);
      const [bubble, setBubble] = React.useState("");
      const [sleeping, setSleeping] = React.useState(false);

      const [affection, setAffection] = React.useState(
        Number(storage.affection) || 0
      );

      const [imageFailed, setImageFailed] =
        React.useState(false);

      const bob = React.useRef(
        new Animated.Value(0)
      ).current;

      const scale = React.useRef(
        new Animated.Value(1)
      ).current;

      const hold = React.useRef(null);
      const bubbleTimer = React.useRef(null);

      const held = React.useRef(false);
      const dragged = React.useRef(false);

      const origin = React.useRef({
        x: pos.x,
        y: pos.y
      });

      const latestPos = React.useRef(pos);

      const save = values => {
        try {
          Object.assign(storage, values);
        } catch (_) {}
      };

      const speak = (message, duration = 2200) => {
        setBubble(message);

        if (bubbleTimer.current) {
          clearTimeout(bubbleTimer.current);
        }

        bubbleTimer.current = setTimeout(() => {
          setBubble("");
        }, duration);
      };

      const bounce = (amount = 1.1) => {
        Animated.sequence([
          Animated.spring(scale, {
            toValue: amount,
            useNativeDriver: true,
            speed: 22,
            bounciness: 8
          }),

          Animated.spring(scale, {
            toValue: 1,
            useNativeDriver: true,
            speed: 18,
            bounciness: 5
          })
        ]).start();
      };

      const increaseAffection = amount => {
        setAffection(current => {
          const next = current + amount;
          save({ affection: next });
          return next;
        });
      };

      const pat = () => {
        setSleeping(false);
        increaseAffection(1);

        const messages = [
          "Ehehe~",
          "That feels nice!",
          "More headpats?",
          "Thank you!"
        ];

        speak(
          messages[
            Math.floor(Math.random() * messages.length)
          ]
        );

        bounce(1.12);
      };

      const pinch = () => {
        increaseAffection(1);

        const messages = [
          "H-Hey! My cheeks!",
          "Puu...!",
          "They're squishy!"
        ];

        speak(
          messages[
            Math.floor(Math.random() * messages.length)
          ],
          2300
        );

        bounce(0.94);
      };

      const boop = () => {
        const messages = [
          "Boop!",
          "Eep!",
          "Hehe, got me!"
        ];

        speak(
          messages[
            Math.floor(Math.random() * messages.length)
          ]
        );

        bounce(1.15);
      };

      const snack = () => {
        setSleeping(false);
        increaseAffection(2);

        speak(
          "A snack? For me? Thank you!",
          2600
        );

        bounce(1.1);
      };

      const sleep = () => {
        const next = !sleeping;

        setSleeping(next);

        speak(
          next
            ? "Zzz... goodnight..."
            : "I'm awake!",
          2300
        );
      };

      // Idle floating animation
      React.useEffect(() => {
        const animation = Animated.loop(
          Animated.sequence([
            Animated.timing(bob, {
              toValue: -4,
              duration: 900,
              useNativeDriver: true
            }),

            Animated.timing(bob, {
              toValue: 2,
              duration: 900,
              useNativeDriver: true
            }),

            Animated.timing(bob, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true
            })
          ])
        );

        animation.start();

        return () => {
          animation.stop();

          if (hold.current) {
            clearTimeout(hold.current);
          }

          if (bubbleTimer.current) {
            clearTimeout(bubbleTimer.current);
          }
        };
      }, []);

      // Dragging and long-press interactions
      const pan = React.useMemo(
        () =>
          PanResponder.create({
            onStartShouldSetPanResponder: () => true,

            onMoveShouldSetPanResponder: (_, gesture) =>
              Math.abs(gesture.dx) +
              Math.abs(gesture.dy) > 3,

            onPanResponderGrant: () => {
              dragged.current = false;
              held.current = false;

              origin.current = {
                ...latestPos.current
              };

              hold.current = setTimeout(() => {
                held.current = true;
                pinch();
              }, 650);
            },

            onPanResponderMove: (_, gesture) => {
              if (
                Math.abs(gesture.dx) +
                Math.abs(gesture.dy) > 7
              ) {
                dragged.current = true;

                if (hold.current) {
                  clearTimeout(hold.current);
                }

                const dimensions =
                  Dimensions.get("window");

                const next = {
                  x: clamp(
                    origin.current.x + gesture.dx,
                    0,
                    Math.max(0, dimensions.width - 112)
                  ),

                  y: clamp(
                    origin.current.y + gesture.dy,
                    30,
                    Math.max(30, dimensions.height - 310)
                  )
                };

                latestPos.current = next;
                setPos(next);
              }
            },

            onPanResponderRelease: () => {
              if (hold.current) {
                clearTimeout(hold.current);
              }

              if (dragged.current) {
                save({
                  x: latestPos.current.x,
                  y: latestPos.current.y
                });

                return;
              }

              if (!held.current) {
                pat();
                setMenu(current => !current);
              }
            },

            onPanResponderTerminate: () => {
              if (hold.current) {
                clearTimeout(hold.current);
              }
            }
          }),
        [sleeping]
      );

      const button = (label, action) =>
        React.createElement(
          Pressable,
          {
            key: label,
            onPress: action,

            style: {
              paddingHorizontal: 10,
              paddingVertical: 7,
              margin: 3,
              borderRadius: 13,
              backgroundColor: "#383044",
              borderWidth: 1,
              borderColor: "#756985"
            }
          },

          React.createElement(
            Text,
            {
              style: {
                color: "#fff",
                fontSize: 15
              }
            },
            label
          )
        );

      // Hidden state
      if (hidden) {
        return React.createElement(
          Pressable,
          {
            onPress: () => {
              setHidden(false);
              save({ hidden: false });
            },

            style: {
              position: "absolute",
              left: 12,
              bottom: 85,
              zIndex: 999999,
              elevation: 999999,
              backgroundColor: "#383044",
              padding: 10,
              borderRadius: 14
            }
          },

          React.createElement(
            Text,
            {
              style: { color: "#fff" }
            },
            "Bring Rena back"
          )
        );
      }

      return React.createElement(
        View,
        {
          pointerEvents: "box-none",

          style: {
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            zIndex: 999999,
            elevation: 999999
          }
        },

        React.createElement(
          View,
          {
            pointerEvents: "box-none",

            style: {
              position: "absolute",
              left: pos.x,
              top: pos.y,
              width: 132,
              alignItems: "center"
            }
          },

          // Speech bubble
          bubble
            ? React.createElement(
                View,
                {
                  style: {
                    backgroundColor:
                      "rgba(42,35,51,0.96)",
                    paddingHorizontal: 10,
                    paddingVertical: 7,
                    borderRadius: 13,
                    marginBottom: 4,
                    maxWidth: 190,
                    borderWidth: 1,
                    borderColor: "#887b98"
                  }
                },

                React.createElement(
                  Text,
                  {
                    style: {
                      color: "#fff",
                      fontSize: 12,
                      textAlign: "center"
                    }
                  },
                  bubble
                )
              )
            : null,

          // Rena sprite
          React.createElement(
            Animated.View,
            {
              ...pan.panHandlers,

              style: {
                width: 112,
                height: 306,

                transform: [
                  { translateY: bob },
                  { scale }
                ]
              }
            },

            imageFailed
              ? React.createElement(
                  View,
                  {
                    style: {
                      width: 112,
                      height: 306,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: "#383044",
                      borderRadius: 14,
                      padding: 8
                    }
                  },

                  React.createElement(
                    Text,
                    {
                      style: {
                        color: "#fff",
                        fontSize: 12,
                        textAlign: "center"
                      }
                    },
                    "Rena's image couldn't load"
                  )
                )
              : React.createElement(
                  Image,
                  {
                    source: {
                      uri: imageURL
                    },

                    resizeMode: "contain",

                    onError: () => {
                      setImageFailed(true);
                    },

                    style: {
                      width: 112,
                      height: 306
                    }
                  }
                ),

            sleeping
              ? React.createElement(
                  Text,
                  {
                    style: {
                      position: "absolute",
                      right: 0,
                      top: 5,
                      color: "#675779",
                      fontWeight: "bold",
                      backgroundColor: "#fff",
                      borderRadius: 10,
                      paddingHorizontal: 5
                    }
                  },
                  "Zzz"
                )
              : null
          ),

          // Interaction menu
          menu
            ? React.createElement(
                View,
                {
                  style: {
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    width: 215
                  }
                },

                button("🍪 Snack", snack),
                button("💤 Sleep", sleep),
                button("👉 Boop", boop),

                button(
                  "💗 " + affection,
                  () => speak(
                    "I like spending time with you!"
                  )
                ),

                button("Hide", () => {
                  setHidden(true);
                  setMenu(false);
                  save({ hidden: true });
                })
              )
            : null,

          // Menu toggle
          React.createElement(
            Pressable,
            {
              onPress: () =>
                setMenu(current => !current),

              style: {
                backgroundColor: "#383044",
                paddingHorizontal: 9,
                paddingVertical: 4,
                borderRadius: 10,
                marginTop: 3
              }
            },

            React.createElement(
              Text,
              {
                style: {
                  color: "#fff",
                  fontSize: 10
                }
              },
              "Rena · tap"
            )
          )
        )
      );
    }

    // Find NavigationContainer
    const NavigationContainer =
      nav.NavigationContainer;

    let patchParent = null;
    let patchMethod = null;

    if (
      typeof NavigationContainer === "function" &&
      typeof NavigationContainer.prototype?.render ===
        "function"
    ) {
      patchParent = NavigationContainer.prototype;
      patchMethod = "render";

    } else if (
      typeof NavigationContainer === "function"
    ) {
      patchParent = nav;
      patchMethod = "NavigationContainer";

    } else if (
      typeof NavigationContainer?.type === "function"
    ) {
      patchParent = NavigationContainer;
      patchMethod = "type";

    } else if (
      typeof NavigationContainer?.render === "function"
    ) {
      patchParent = NavigationContainer;
      patchMethod = "render";
    }

    if (!patchParent || !patchMethod) {
      api.logger.error(
        "Rena could not patch NavigationContainer. Export type: " +
        (NavigationContainer === null
          ? "null"
          : typeof NavigationContainer)
      );

      api.toasts.showToast(
        "Rena: navigation component was not patchable. Check plugin logs."
      );

      return;
    }

    try {
      patcher.after(
        patchMethod,
        patchParent,
        (_args, result) => {
          if (!result) return result;

          return React.createElement(
            React.Fragment,
            null,
            result,

            React.createElement(Pet, {
              key: "rena-companion-overlay"
            })
          );
        }
      );

      api.logger.info(
        "Rena successfully patched NavigationContainer. Target: " +
        patchMethod
      );

      api.toasts.showToast(
        "Rena's interface hook is installed. Look for her on screen!"
      );

    } catch (error) {
      api.logger.error(
        "Rena failed to attach: " + String(error)
      );

      api.toasts.showToast(
        "Rena couldn't attach to Discord. Check plugin logs."
      );
    }
  },

  stop() {
    // Distra automatically removes this plugin's patches.
  }
})
