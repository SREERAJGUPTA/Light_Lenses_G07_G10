import {image} from './physics/optics.js'
import {fmt,distance} from './rendering/diagram.js'
import {btn} from './ui.js'
export function lesson(s){
 const r=image(s.u,s.f,s.h)
 if(s.manual)return 'Two paths from one object point are enough. Use the dashed tool only for extensions.'
 if(s.depth==='Discover')return r.kind==='parallel'?'The rays now travel side by side. Where could a screen catch a sharp image?':r.kind==='virtual'?'The rays spread out. Look back along their paths. Where do they seem to start?':'The rays meet on the right. Predict which way the arrow will point.'
 if(s.depth==='Foundation')return 'F₁ is the object focus at −f. F₂ is the image focus at +f. Dashed traces extend rays geometrically.'
 const power=fmt(1/s.f)
 if(s.depth==='Board mastery')return 'P = '+power+' D. Use 1/v = 1/f + 1/u with a negative object coordinate. '+(r.hi==null?'No finite image.':'The signed image height is '+distance(r.hi)+' cm.')
 if(s.depth==='Advanced')return 'A ray at height y changes slope by −y/f. Here the output vergence is '+fmt(1/s.u+1/s.f,3)+' m⁻¹. Compare the marginal rays with the two-surface model.'
 return 'Investigate the minimum real object–screen separation. Write |u| + v in terms of |u|. Why do two possible settings merge at 4f?'
}
export function pathway(s){
 const topics={
  1:['Can you identify glass by its profile?','Rotate the element, inspect the section, then compare the parallel beam after immersion.','Shape and relative index together set the power.','Could an air bubble focus like a negative lens in water?'],
  2:['Where does a ray bend?','Set the angle and height to zero. Increase height and inspect both surface normals.','Each surface changes the direction according to its own normal.','What if you reverse the transmitted ray?'],
  3:['Which two rays would you choose?','Draw one parallel ray and one central ray. Check the paths before adding the image.','The intersection of independent outgoing lines fixes a point.','How can a third ray reveal a mistake?'],
  4:['When can a convex lens magnify?','Compare Beyond 2F, At 2F and F to 2F. Follow the image tip.','The size ratio is set by the ratio of conjugate distances.','Where should a slide sit in a projector?'],
  5:['Can a diverging lens ever focus light?','Inspect a real object, then try Virtual object in Compound optics.','A negative lens reduces convergence. A strongly convergent beam can remain convergent.','Which condition makes the output parallel?'],
  6:['Does half a lens give half an image?','Find focus and cover the upper half. Compare brightness and image shape.','The remaining pupil receives light from multiple points. Clipping can affect brightness across the field.','How does a smaller aperture affect defocus?'],
  7:['Why does the graph break?','Follow v as |u| approaches f. Switch to reciprocals.','The output vergence crosses zero while image distance becomes unbounded.','What is the intercept of the reciprocal graph?'],
  8:['Can the same glass reverse its power?','Match the indices and then immerse the lens.','The sign of the index contrast matters.','Which curvature gives no power in any surrounding liquid?'],
  9:['Does zero power mean no optical change?','Set the beam expander to parallel input. Compare the entering and leaving widths.','An afocal pair can change beam diameter while preserving parallelism.','Can you reverse the order and narrow the beam?'],
  10:['Does the pupil focus the eye?','Choose myopia. Reduce the pupil and compare focus position with blur.','Changing power moves the focus. The pupil limits the admitted rays.','What would change for a near object?'],
  11:['Which telescope is shorter?','Compare the two refractors at normal adjustment.','The Galilean eyepiece intercepts converging rays before the objective focus.','How does the sign of the eyepiece affect orientation?']
 }
 const [q,trial,result,transfer]=topics[s.lab]
 return `<h3>${q}</h3><p class="kicker">${s.depth} · Investigation</p><p>Predict the outcome before you try it.</p><p>${trial}</p>
 <details><summary>Reveal the observation</summary><p>${result}</p><p>${transfer}</p></details>${btn('Return to experiment','close',true)}`
}
