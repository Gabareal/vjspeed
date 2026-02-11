import { GestureDescription, Finger, FingerCurl } from 'fingerpose';
  
const VGesture = new GestureDescription('V');
const JGesture = new GestureDescription('J');

//J GESTURE

JGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
JGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
JGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
JGesture.addCurl(Finger.Middle, FingerCurl.HalfCurl, 0.9);
JGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
JGesture.addCurl(Finger.Ring, FingerCurl.HalfCurl, 0.9);
JGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);
JGesture.addCurl(Finger.Pinky, FingerCurl.HalfCurl, 0.9);


//V GESTURE
VGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
VGesture.addCurl(Finger.Middle, FingerCurl.NoCurl, 1.0);
  
// ring: curled
VGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
VGesture.addCurl(Finger.Ring, FingerCurl.HalfCurl, 0.9);

// pinky: curled
VGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);
VGesture.addCurl(Finger.Pinky, FingerCurl.HalfCurl, 0.9);


export {
    VGesture, JGesture
}