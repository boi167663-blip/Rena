definePlugin => ({
  start(api) {
    const React = api.common.React;
    const RN = api.common.ReactNative;
    const nav = api.common.NavigationNative;
    const { View, Text, Image, Pressable, PanResponder, Animated, Dimensions } = RN;
    const patcher = api.patcher;
    const storage = api.storage;
    const imageURL = "https://raw.githubusercontent.com/boi167663-blip/Rena/main/rena.webp";
    const saved = storage || {};
    const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

    function Pet() {
      const [pos, setPos] = React.useState({ x: Number(saved.x) || 12, y: Number(saved.y) || 190 });
      const [hidden, setHidden] = React.useState(saved.hidden === true);
      const [menu, setMenu] = React.useState(false);
      const [bubble, setBubble] = React.useState("");
      const [sleeping, setSleeping] = React.useState(false);
      const [affection, setAffection] = React.useState(Number(saved.affection) || 0);
      const bob = React.useRef(new Animated.Value(0)).current;
      const scale = React.useRef(new Animated.Value(1)).current;
      const hold = React.useRef(null);
      const held = React.useRef(false);
      const dragged = React.useRef(false);
      const origin = React.useRef({ x: pos.x, y: pos.y });
      const bubbleTimer = React.useRef(null);

      React.useEffect(() => {
        const loop = Animated.loop(Animated.sequence([
          Animated.timing(bob, { toValue: -4, duration: 900, useNativeDriver: true }),
          Animated.timing(bob, { toValue: 2, duration: 900, useNativeDriver: true }),
          Animated.timing(bob, { toValue: 0, duration: 600, useNativeDriver: true })
        ]));
        loop.start();
        return () => { loop.stop(); if (hold.current) clearTimeout(hold.current); if (bubbleTimer.current) clearTimeout(bubbleTimer.current); };
      }, []);

      const save = (v) => { try { Object.assign(storage, v); } catch (_) {} };
      const speak = (s, ms = 2000) => {
        setBubble(s);
        if (bubbleTimer.current) clearTimeout(bubbleTimer.current);
        bubbleTimer.current = setTimeout(() => setBubble(""), ms);
      };
      const bounce = (n = 1.1) => Animated.sequence([
        Animated.spring(scale, { toValue:n, useNativeDriver:true, speed:22, bounciness:8 }),
        Animated.spring(scale, { toValue:1, useNativeDriver:true, speed:18, bounciness:5 })
      ]).start();
      const pat = () => {
        setSleeping(false);
        setAffection(v => { save({ affection:v+1 }); return v+1; });
        speak(["Ehehe~","That feels nice!","More headpats?","Thank you!"][Math.floor(Math.random()*4)]);
        bounce(1.12);
      };
      const pinch = () => { setAffection(v => { save({ affection:v+1 }); return v+1; }); speak(["H-Hey! My cheeks!","Puu...!","They're squishy!"][Math.floor(Math.random()*3)],2300); bounce(.94); };
      const boop = () => { speak(["Boop!","Eep!","Hehe, got me!"][Math.floor(Math.random()*3)]); bounce(1.15); };
      const snack = () => { setSleeping(false); setAffection(v => { save({ affection:v+2 }); return v+2; }); speak("A snack? For me? Thank you!",2600); bounce(1.1); };
      const sleep = () => { const next=!sleeping; setSleeping(next); speak(next?"Zzz... goodnight...":"I'm awake!",2300); };

      const pan = React.useMemo(() => PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_,g) => Math.abs(g.dx)+Math.abs(g.dy)>3,
        onPanResponderGrant: () => {
          dragged.current=false; held.current=false; origin.current={...pos};
          hold.current=setTimeout(()=>{held.current=true;pinch();},650);
        },
        onPanResponderMove: (_,g) => {
          if (Math.abs(g.dx)+Math.abs(g.dy)>7) {
            dragged.current=true;
            if (hold.current) clearTimeout(hold.current);
            const d=Dimensions.get("window");
            setPos({x:clamp(origin.current.x+g.dx,0,d.width-112),y:clamp(origin.current.y+g.dy,30,d.height-310)});
          }
        },
        onPanResponderRelease: () => {
          if (hold.current) clearTimeout(hold.current);
          if (dragged.current) { save({x:pos.x,y:pos.y}); return; }
          if (!held.current) { pat(); setMenu(v=>!v); }
        },
        onPanResponderTerminate: () => { if (hold.current) clearTimeout(hold.current); }
      }), [pos, sleeping]);

      const button = (label, fn) => React.createElement(Pressable,{key:label,onPress:fn,style:{paddingHorizontal:10,paddingVertical:7,margin:3,borderRadius:13,backgroundColor:"#383044",borderWidth:1,borderColor:"#756985"}},React.createElement(Text,{style:{color:"#fff",fontSize:15}},label));
      if (hidden) return React.createElement(Pressable,{onPress:()=>{setHidden(false);save({hidden:false});},style:{position:"absolute",left:12,bottom:85,zIndex:999999,backgroundColor:"#383044",padding:10,borderRadius:14}},React.createElement(Text,{style:{color:"#fff"}},"Bring Rena back"));

      return React.createElement(View,{pointerEvents:"box-none",style:{position:"absolute",left:0,right:0,top:0,bottom:0,zIndex:999999}},
        React.createElement(View,{pointerEvents:"box-none",style:{position:"absolute",left:pos.x,top:pos.y,width:112,alignItems:"center"}},
          bubble ? React.createElement(View,{style:{backgroundColor:"rgba(42,35,51,.96)",paddingHorizontal:10,paddingVertical:7,borderRadius:13,marginBottom:4,maxWidth:190,borderWidth:1,borderColor:"#887b98"}},React.createElement(Text,{style:{color:"#fff",fontSize:12,textAlign:"center"}},bubble)) : null,
          React.createElement(Animated.View,{...pan.panHandlers,style:{width:112,height:306,transform:[{translateY:bob},{scale}]}},
            React.createElement(Image,{source:{uri:imageURL},resizeMode:"contain",style:{width:112,height:306}}),
            sleeping ? React.createElement(Text,{style:{position:"absolute",right:0,top:5,color:"#675779",fontWeight:"bold",backgroundColor:"#fff",borderRadius:10,paddingHorizontal:5}},"Zzz") : null
          ),
          menu ? React.createElement(View,{style:{flexDirection:"row",flexWrap:"wrap",justifyContent:"center",width:205}},
            button("🍪",snack),button("💤",sleep),button("💗",()=>speak("I like spending time with you!")),button("×",()=>{setHidden(true);setMenu(false);save({hidden:true});})
          ) : null,
          React.createElement(Pressable,{onPress:()=>setMenu(v=>!v),style:{backgroundColor:"#383044",paddingHorizontal:9,paddingVertical:4,borderRadius:10,marginTop:3}},React.createElement(Text,{style:{color:"#fff",fontSize:10}},"Rena · tap"))
        )
      );
    }

    const NavigationContainer = nav && nav.NavigationContainer;
    let target = NavigationContainer && NavigationContainer.prototype && typeof NavigationContainer.prototype.render === "function"
      ? NavigationContainer.prototype : NavigationContainer;
    if (target && typeof target.render === "function") {
      patcher.after("render", target, (_args, result) => result ? React.createElement(React.Fragment,null,result,React.createElement(Pet,{key:"rena-companion"})) : result);
      api.logger.info("Rena Companion mounted on NavigationContainer.");
      api.toasts.showToast("Rena is here! Drag her around; tap for headpats; hold for cheek pinches.");
    } else {
      api.logger.error("NavigationContainer render target was not found; overlay cannot be mounted on this Distra build.");
      api.toasts.showToast("Rena Companion: overlay hook not found. Check plugin logs.");
    }
  },
  stop() {}
})
