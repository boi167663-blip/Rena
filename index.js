(function (vendetta) {
    const { React, ReactNative } = vendetta.metro.common;
    const { after } = vendetta.patcher;
    const { View, Text, Image, Animated, PanResponder, Dimensions } = ReactNative;

    let unpatch;
    let mounted = false;

    // Replace these with your direct Postimages links (https://postimg.cc...)
    const SPRITES = {
        idle: "https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg",
        happy: "https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg",
        dragged: "https://i.postimg.cc/brdFjWCh/47FE3C76-FAFA-4759-A86A-C66889AEAE43.png"
    };

    function ScreenPet() {
        const { width, height } = Dimensions.get("window");

        const pan = React.useRef(new Animated.ValueXY({ x: width - 500, y: height - 500 })).current;
        const [sprite, setSprite] = React.useState(SPRITES.idle);
        const [message, setMessage] = React.useState("");
        const [facingLeft, setFacingLeft] = React.useState(false);

        React.useEffect(() => {
            mounted = true;
            return () => { mounted = false; };
        }, []);

        const say = (text, tempSprite) => {
            setMessage(text);
            if (tempSprite) setSprite(tempSprite);
            setTimeout(() => {
                setMessage("");
                setSprite(SPRITES.idle);
            }, 2000);
        };

        React.useEffect(() => {
            const interval = setInterval(() => {
                const randomX = Math.max(20, Math.min(width - 90, Math.random() * width));
                const randomY = Math.max(60, Math.min(height - 150, Math.random() * height));

                setFacingLeft(randomX < pan.x._value);

                Animated.spring(pan, {
                    toValue: { x: randomX, y: randomY },
                    useNativeDriver: false,
                    friction: 7
                }).start();
            }, 5000);

            return () => clearInterval(interval);
        }, []);

        const panResponder = React.useRef(
            PanResponder.create({
                onStartShouldSetPanResponder: () => true,
                onPanResponderGrant: () => {
                    pan.setOffset({ x: pan.x._value, y: pan.y._value });
                    pan.setValue({ x: 0, y: 0 });
                    setSprite(SPRITES.dragged);
                },
                onPanResponderMove: Animated.event(
                    [null, { dx: pan.x, dy: pan.y }],
                    { useNativeDriver: false }
                ),
                onPanResponderRelease: (_, gesture) => {
                    pan.flattenOffset();
                    if (Math.abs(gesture.dx) < 5 && Math.abs(gesture.dy) < 5) {
                        say("Purr~", SPRITES.happy);
                    } else {
                        say("Wheee!", SPRITES.idle);
                    }
                }
            })
        ).current;

        return React.createElement(
            Animated.View,
            {
                style: {
                    position: "absolute",
                    transform: [{ translateX: pan.x }, { translateY: pan.y }],
                    zIndex: 99999,
                    elevation: 99999,
                    alignItems: "center"
                },
                ...panResponder.panHandlers
            },
            message !== ""
                ? React.createElement(
                      View,
                      {
                          style: {
                              backgroundColor: "rgba(0, 0, 0, 0.75)",
                              paddingHorizontal: 8,
                              paddingVertical: 4,
                              borderRadius: 10,
                              marginBottom: 4
                          }
                      },
                      React.createElement(
                          Text,
                          { style: { color: "#FFFFFF", fontSize: 12, fontWeight: "bold" } },
                          message
                      )
                  )
                : null,
            React.createElement(Image, {
                source: { uri: sprite },
                style: {
                    width: 64,
                    height: 64,
                    resizeMode: "contain",
                    transform: [{ scaleX: facingLeft ? -1 : 1 }]
                }
            })
        );
    }

    return {
        onLoad() {
            // Hooks into the top-level React Native View container
            unpatch = after("render", View, (args, res) => {
                if (!mounted && args[0]?.style?.flex === 1 && res?.props?.children) {
                    mounted = true;
                    const children = Array.isArray(res.props.children)
                        ? res.props.children
                        : [res.props.children];
                    return React.cloneElement(res, {}, ...children, React.createElement(ScreenPet, { key: "screen-pet" }));
                }
                return res;
            });
        },
        onUnload() {
            mounted = false;
            if (unpatch) unpatch();
        }
    };
})(window.vendetta);
