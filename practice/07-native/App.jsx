import React,{useState} from 'react';
import {View,Text,Pressable,StyleSheet} from 'react-native';

export default function App(){
  const [n,set]=useState(0);
  return <View style={s.page}>
    <Text style={s.title}>书单 · {n}/3</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="添加一本"
      disabled={n===3} accessibilityState={{disabled:n===3}}
      onPress={()=>set(x=>Math.min(3,x+1))}
      style={({pressed})=>[s.btn,(pressed||n===3)&&s.dim]}>
      <Text style={s.label}>添加一本</Text>
    </Pressable>
    <Pressable accessibilityRole="button" onPress={()=>set(0)} style={s.btn}>
      <Text style={s.label}>重置</Text>
    </Pressable>
  </View>;
}
const s=StyleSheet.create({
  page:{paddingTop:70,paddingHorizontal:24,maxWidth:540},
  title:{fontSize:24,color:'#142f4b'},
  btn:{padding:14,borderRadius:10,backgroundColor:'#075e56',marginTop:12},
  label:{fontSize:18,color:'white',textAlign:'center'},
  dim:{opacity:0.6}
});
