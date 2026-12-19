// Uses Distra's Vendetta/Bunny compatibility layer
const { metro, patcher } = window.vendetta || window.bunny;
const { React, ReactNative } = metro.common;
const { View, Image, Animated, PanResponder, Dimensions, StyleSheet } = ReactNative;

// Replace these with direct links to your transparent Rena GIFs/PNGs
// Tip: You can grab her chibi sprites from the Blue Archive Wiki gallery and convert/host them
const SPRITES = {
  idle: "[![IMG-2949.jpg](https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg)](https://postimg.cc/JGKp5SCS)",
  walk: "[![IMG-2949.jpg](https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg)](https://postimg.cc/JGKp5SCS)",
  drag: "[![IMG-2949.jpg](https://i.postimg.cc/6pxFtNj6/IMG-2949.jpg)](https://postimg.cc/JGKp5SCS)",
};

const PET_SIZE = 90;

function RenaPet() {
  const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

  // Start near the bottom-right above the Discord message bar
  const pan = React.useRef(
    new Animated.ValueXY({
      x: screenWidth - PET_SIZE - 20,
      y: screenHeight - PET_SIZE - 110,
    })
  ).current;

  const [state, setState] = React.useState("idle"); // "idle" | "walk" | "drag"
  const [facingRight, setFacingRight] = React.useState(false);

  const isDragging = React.useRef(false);
  const currentPos = React.useRef({
    x: screenWidth - PET_SIZE - 20,
    y: screenHeight - PET_SIZE - 110,
  });

  // Track exact coordinates for smooth transitions
  React.useEffect(() => {
    const id = pan.addListener((val) => {
      currentPos.current = val;
    });
    return () => pan.removeListener(id);
  }, []);

  // Autonomous wandering loop
  React.useEffect(() => {
    let activeAnim = null;

    const loop = setInterval(() => {
      if (isDragging.current) return;

      // 45% chance to stay idle, 55% chance to walk
      if (Math.random() < 0.45) {
        setState("idle");
        return;
      }

      const targetX = Math.random() * (screenWidth - PET_SIZE - 20) + 10;
      const distance = Math.abs(targetX - currentPos.current.x);
      if (distance < 15) return;

      setFacingRight(targetX > currentPos.current.x);
      setState("walk");

      activeAnim = Animated.timing(pan.x, {
        toValue: targetX,
        duration: distance * 18, // Adjust speed here (higher = slower)
        useNativeDriver: false,
      });

      activeAnim.start(({ finished }) => {
        if (finished && !isDragging.current) {
          setState("idle");
        }
      });
    }, 3500);

    return () => {
      clearInterval(loop);
      if (activeAnim) activeAnim.stop();
    };
  }, [screenWidth]);

  // Touch & drag handler
  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        isDragging.current = true;
        pan.stopAnimation();
        setState("drag");
        pan.setOffset({
          x: currentPos.current.x,
          y: currentPos.current.y,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
        isDragging.current = false;
        setState("idle");
      },
    })
  ).current;

  return React.createElement(
    View,
    { style: styles.overlay, pointerEvents: "box-none" },
    React.createElement(
      Animated.View,
      {
        ...panResponder.panHandlers,
        style: [
          styles.petContainer,
          {
            transform: [
              { translateX: pan.x },
              { translateY: pan.y },
              // Flip sprite horizontally when walking right (assuming default sprite faces left)
              { scaleX: facingRight ? -1 : 1 },
            ],
          },
        ],
      },
      React.createElement(Image, {
        source: { uri: SPRITES[state] || SPRITES.idle },
        style: styles.sprite,
        resizeMode: "contain",
      })
    )
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  petContainer: {
    position: "absolute",
    width: PET_SIZE,
    height: PET_SIZE,
  },
  sprite: {
    width: "100%",
    height: "100%",
  },
});

let unpatch;

export default {
  onLoad() {
    // Patch Discord's root View so Rena floats across every screen
    unpatch = patcher.after("render", View, (args, res) => {
      // Only attach to the top-level root wrapper to avoid duplicating pets
      if (args?.[0]?.style?.flex === 1 && !args[0]?.__renaInjected) {
        args[0].__renaInjected = true;
        return React.createElement(
          React.Fragment,
          null,
          res,
          React.createElement(RenaPet, null)
        );
      }
      return res;
    });
  },
  onUnload() {
    if (unpatch) unpatch();
  },
};
