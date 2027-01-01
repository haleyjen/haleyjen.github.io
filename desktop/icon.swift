import AppKit
let canvas = NSImage(size: NSSize(width: 1024, height: 1024))
canvas.lockFocus()
let body = NSBezierPath(roundedRect: NSRect(x: 74,y: 74,width: 876,height: 876),xRadius: 201,yRadius: 201)
NSGraphicsContext.saveGraphicsState()
let shadow = NSShadow()
shadow.shadowOffset = NSSize(width: 0, height: -14)
shadow.shadowBlurRadius = 25
shadow.shadowColor = NSColor.black.withAlphaComponent(0.21)
shadow.set()
NSColor.white.setFill()
body.fill()
NSGraphicsContext.restoreGraphicsState()
NSGradient(starting:NSColor(srgbRed:0.97,green:0.35,blue:0.29,alpha:1), ending:NSColor(srgbRed:0.79,green:0.07,blue:0.19,alpha:1))!.draw(in:body,angle:-60)
let lines = NSBezierPath()
lines.lineWidth = 66
lines.lineCapStyle = .round
for end in [CGFloat(295),CGFloat(729)] {
    lines.move(to:NSPoint(x:278,y:512))
    lines.curve(to:NSPoint(x:735,y:end),controlPoint1:NSPoint(x:596,y:512),controlPoint2:NSPoint(x:421,y:end))
}
lines.move(to:NSPoint(x:460,y:512))
lines.line(to:NSPoint(x:686,y:512))
NSColor.white.setStroke()
lines.stroke()
NSColor.white.setFill()
let dots: [(CGFloat,CGFloat,CGFloat)] = [(CGFloat(288),CGFloat(512),CGFloat(102)),(731,729,70),(731,295,70),(688,512,58)]
for (cx,cy,r) in dots {
 NSBezierPath(ovalIn:NSRect(x:cx-r,y:cy-r,width:r*2,height:r*2)).fill()
}
canvas.unlockFocus()
let rep = NSBitmapImageRep(data:canvas.tiffRepresentation!)!
try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:"icon-original.png"))
