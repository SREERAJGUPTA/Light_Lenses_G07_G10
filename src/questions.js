import {image,maker,system,snell} from './physics/optics.js'
export const levels=['Discover','Foundation','Board mastery','Advanced','Olympiad']
const investigations=[
 [4,'Does every convex lens magnify?',false,'Beyond 2F the refracted rays meet between F and 2F. The image height is smaller.','Compare 3F with 1.5F.'],
 [4,'Can a convex lens make a virtual image?',true,'Inside F, outgoing rays diverge. Their extensions intersect on the object side.','Cross the focus slowly.'],
 [9,'Can a diverging lens form a real image?',true,'A sufficiently convergent incident bundle keeps converging after the lens.','Compare the virtual-object preset with its first stage.'],
 [6,'Will covering the upper half erase the top of the image?',false,'Each visible object point can still send rays through the lower half. Clipping can change brightness.','Cover the lens and watch the screen.'],
 [6,'Can rays from the object tip pass through the lower half?',true,'A point emits over many directions. A pupil selects directions, not a matching region of the object.','Compare extended bundles before and after covering.'],
 [6,'Does increasing aperture increase ideal image height?',false,'Height depends on v/u. Aperture affects light collection and blur.','Hold u and f fixed and change the opening.'],
 [4,'Can a nearby screen focus the image at u = −f?',false,'Each point produces a parallel bundle with no finite intersection.','Pause the sweep at F.'],
 [4,'Does an image at infinity mean that light has vanished?',false,'Light still propagates. A second converging lens can bring the parallel beam to a focus.','Set up a second lens for a parallel beam.'],
 [5,'Can an observer see a virtual image?',true,'The eye collects diverging light and forms a real retinal image.','Follow the backward extensions.'],
 [11,'Could a camera photograph a virtual image?',true,'Its objective can refocus the arriving rays onto a sensor.','Try focusing a camera on a reflected scene.'],
 [10,'Can a plain screen alone refocus a diverging bundle?',false,'A screen scatters arriving light. The eye adds refracting power first.','Adjust the power of the eye.'],
 [3,'Does a luminous point emit only three rays?',false,'Principal rays are convenient samples of a continuous bundle.','Change Three to Bundle in the solution.'],
 [3,'Can two distinct, nonparallel outgoing rays locate an ideal image point?',true,'Two lines fix an intersection. A third checks the construction.','Draw two paths from B.'],
 [2,'Is a centre ray guaranteed to remain on the same line through a thick lens?',false,'The two surface bends occur at different positions. A lateral shift is possible.','Vary thickness for an inclined incident ray.'],
 [8,'Do all parallel rays meet at one exact point in a spherical lens?',false,'Marginal and paraxial intercepts can differ because of spherical aberration.','Reduce the aperture and compare intercepts.'],
 [5,'Does energy propagate along the dashed backward extensions?',false,'Extensions locate an apparent source. The energy travels along the outgoing rays.','Follow the arrowheads.'],
 [8,'Is 2F necessarily a centre of curvature?',false,'The two radii and refractive indices jointly determine f.','Change the medium without changing either radius.'],
 [8,'Must a thicker lens have more power?',false,'A flat slab can be very thick with zero focusing power.','Set both radius controls to flat.'],
 [8,'Can a liquid reverse the action of a glass lens?',true,'The relative index can fall below one. Then the thin-lens power changes sign.','Compare matched indices with immersion.'],
 [9,'Does an afocal system leave every ray on its original line?',false,'Zero C preserves collimation but a beam can change diameter and direction.','Inspect a beam expander.'],
 [9,'Can reversing two separated lenses change the final image position?',true,'The effective power is symmetric in the two powers. The principal planes need not be.','Exchange the two focal lengths.'],
 [9,'Can an intermediate image serve as the object for another lens?',true,'Use the first predicted image coordinate relative to the next lens, even if the beam is intercepted.','Reveal the first stage.'],
 [7,'Does an inverted image necessarily have negative v?',false,'For negative u and positive v, m is negative. That gives an inverted real image.','Compare the signs at 2F.'],
 [7,'Does negative magnification mean diminished?',false,'The sign gives orientation. Absolute magnitude gives the size ratio.','Test m = −2.'],
 [4,'Are real images always smaller?',false,'Between F and 2F a convex lens forms an enlarged real image.','Move the object from 3F towards F.']
]
export function questions(n=0){
 const f=.08+.01*(n%5),u=-3*f,r=image(u,f),cm=x=>+(100*x).toFixed(4)
 const q=investigations.map(([lab,prompt,yes,why,tryIt],i)=>({lab,prompt,answer:yes?'Yes':'No',why,tryIt,hint:'Predict first. '+tryIt,level:[2,13,14,17,18,19,20,21].includes(i)?3:i%2}))
 const add=(level,lab,prompt,answer,unit,why,tryIt)=>q.push({level,lab,prompt,answer,unit,why,tryIt:tryIt||'Double all axial distances. Which ratios stay fixed?',hint:why.split('.')[0]+'.'})
 const p='A converging lens has f = '+cm(f)+' cm. '
 const z=p+'An arrow stands '+cm(-u)+' cm to its left. '
 add(2,4,z+'Find v.',cm(r.v),'cm','Use 1/v = 1/f + 1/u. Invert the sum with negative u.')
 add(2,7,z+'Find signed m.',r.m,'','Divide signed image distance by object coordinate. Keep the negative sign for inversion.')
 add(2,7,z+'The object is 6 cm tall. Find signed image height.',r.m*6,'cm','Find m from the two distances. Multiply by positive object height.')
 add(2,4,p+'A detector receives a sharp image at 2F. Find u.',-cm(2*f),'cm','Use the equal-size case. The object is on the negative side.')
 add(2,5,'A negative lens has |f| = '+cm(f)+' cm. The object is at −2|f|. Find v.',100*image(-2*f,-f).v,'cm','Add two negative vergences. Invert their sum.')
 add(2,5,'An erect image has one third the height of the object at u = −30 cm. Find v.',-10,'cm','Erect means positive m. Multiply m by u.')
 add(2,7,'A student gives +4 D for f = −25 cm. Enter the corrected power.',1/-.25,'D','Convert centimetres to metres. The reciprocal retains the sign.')
 add(2,7,'A reading lens has power +5 D. Find its focal length.',100/5,'cm','Invert power in metres. Multiply by 100.')
 add(2,7,'A screen at +40 cm holds the image of an object at −20 cm. Find f.',100/(1/.4+1/.2),'cm','Subtract the signed object vergence from image vergence. Take the reciprocal.')
 add(1,4,p+'Where does an axial star focus?',cm(f),'cm','An axial star supplies parallel rays. These meet at F₂.')
 add(1,4,'An object is 7 cm tall at 2F. Give the magnitude of image height.',7,'cm','At 2F the image is equal in size. Ignore orientation for a magnitude.')
 add(1,3,'How many independent principal rays are sufficient to locate a finite image point?',2,'rays','An intersection fixes the point. A further ray is a check.')
 add(1,4,'How many finite screen positions give sharp focus for one object at F?',0,'positions','Parallel rays have no finite intersection. Moving the screen cannot make them converge.')
 add(1,6,'An ideal circular pupil is covered over one semicircle. What fraction of area remains?',.5,'','A diameter divides the circle equally. This area fraction alone cannot predict every field brightness.')
 add(3,6,'A 4 cm diameter aperture focuses at 30 cm. Estimate the blur diameter at 15 cm.',4*Math.abs(1-15/30),'cm','Use similar triangles. Multiply D by |1−z/v|.')
 add(3,6,'For f = 12 cm, find the minimum object-to-screen distance for a real image.',4*12,'cm','At the minimum, the two conjugate distances coincide. Both equal 2f.')
 add(4,6,'A fixed object and screen are 100 cm apart. Two sharp lens positions differ by 60 cm. Find f.',(100**2-60**2)/400,'cm','Use the two distances (L ± d)/2. Their product divided by L gives f.')
 add(3,8,'In air a symmetric lens has radii +20 and −20 cm, index 1.5. Find f.',100/maker(.2,-.2,1.5),'cm','Use the signed curvature difference. Multiply by n−1 to get power.')
 add(3,8,'A plano-convex lens has R₁ = 25 cm and n = 1.5 in air. Find power.',maker(.25,Infinity,1.5),'D','A plane contributes zero curvature. Use metres for the remaining radius.')
 add(3,8,'The lens and liquid have identical refractive indices. Find ideal power.',maker(.2,-.2,1.5,1.5),'D','Use the relative index. Its difference from unity vanishes.')
 add(3,2,'A ray enters glass of index 1.5 from air at 30°. Find the refracted angle.',snell(Math.PI/6,1,1.5)*180/Math.PI,'°','Measure from the normal. Divide sin i by the glass index and take the inverse sine.')
 add(3,2,'Find the critical angle from glass (1.5) to air.',Math.asin(1/1.5)*180/Math.PI,'°','At threshold the transmitted ray grazes the boundary. Set sin r to one.')
 add(3,2,'Light travels at 300 million m/s in vacuum. Give its speed in index 1.5, in millions of m/s.',300/1.5,'million m/s','Index is c divided by speed. Rearrange before substituting.')
 add(3,9,'Two lenses in contact have powers +8 and −3 D. Find total power.',8-3,'D','Contact powers add. Keep both signs.')
 add(3,9,'Choose a lens to cancel a +12 D lens in contact. Give its power.',-12,'D','The power sum must vanish. Use equal magnitude with opposite sign.')
 const pair=system([{x:0,f:.1},{x:.05,f:.2}],-.3)
 add(3,9,'Lenses of +10 cm and +20 cm are 5 cm apart. Find equivalent focal length.',100*pair.F,'cm','Subtract dP₁P₂ from the contact power. Invert the result in SI units.')
 add(4,9,'Separate a +10 D and +5 D pair to make it afocal. Find separation.',100*(10+5)/(10*5),'cm','Set the equivalent power to zero. Solve the separation term in metres.')
 add(4,9,'A +10 cm lens predicts x = 15 cm. A second lens is at x = 10 cm. Find its signed u.',15-10,'cm','Subtract the second lens coordinate from the predicted position. Converging input gives positive u.')
 add(4,9,'A diverging lens f = −10 cm receives a virtual object at +5 cm. Find v.',100*image(.05,-.1).v,'cm','Use positive u. The input convergence exceeds the negative lens power.')
 add(4,9,'A relay uses two successive magnifications −0.5 and −2. Find total m.',-.5*-2,'','Multiply stage magnifications. Two inversions yield an erect image.')
 add(3,11,'A relaxed magnifier has f = 5 cm. Use D = 25 cm to find angular gain.',25/5,'×','For relaxed viewing use D/f. The object sits at the focus.')
 add(3,11,'A 5 cm magnifier gives a final image at the near point, D = 25 cm. Find angular gain.',1+25/5,'×','Assume negligible eye distance. Add one to D/f.')
 add(3,11,'An astronomical telescope uses +60 and +5 cm lenses. Find normal tube length.',60+5,'cm','Make the focal planes coincide. Add the signed focal lengths.')
 add(4,11,'A Galilean telescope has objective +60 and eyepiece −5 cm. Find signed angular magnification.',-60/-5,'×','Use −fₒ/fₑ. A positive result predicts erect orientation.')
 add(4,11,'A microscope objective has m = −12 and a relaxed eyepiece gives 5×. Find signed total gain.',-12*5,'×','Combine transverse and angular gains by multiplication. Retain orientation.')
 add(3,10,'A relaxed model eye has 2 D excess power. What contact power restores distant focus?',-2,'D','Use a negative correction to offset excess convergence. This is a model experiment.')
 return q
}
