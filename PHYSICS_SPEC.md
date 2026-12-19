# Optical conventions

Light travels right. Coordinates in metres, slopes in radians in the small-angle limit, positive heights up. Interface displays cm by default. O is the thin lens plane. F₁ at −f is the object focus, F₂ at +f the image focus. They swap sides for negative power.

For a point at (u,h), 1/v = 1/f + 1/u, m = v/u, hᵢ = mh. Positive v gives a real image. Positive u represents converging input. A point at infinity uses axial parallel rays. At u = −f the output is parallel with no finite conjugate. Never interpolate across this pole. Power in dioptres is reciprocal focal length in metres.

Construct rays by propagating height y by distance d as y + ds and changing slope s to s − y/f. Dashed segments are geometric extensions. Use the paraxial model for ideal thin lenses only. It omits diffraction, aberrations and thickness. Arrow constructions use an unbounded ideal plane unless an aperture is specified. Glass shading is illustrative.

In air use [y,s] and column vectors. Each element left-multiplies translation and refraction in encounter order. F = −1/C. Translate from object to input first, then v = −B′/D′. Output magnification is 1/D′ when finite. Treat vergence within 10⁻¹⁰ D of zero as collimated.

A pupil sample p reaches screen z at p(1−z/v) + zh/u. A uniform circular pupil gives blur diameter D|1−z/v|. Colour and relative brightness are illustrative. Omit diffraction and field vignetting. The sharp indicator uses a 0.5 mm footprint threshold. Cross-section intersects each spherical cap and applies vector Snell refraction. A failed exit stops transmission. The physical GLB is a representative profile, not the variable geometry of a manufactured prescription.

Reduced vector [y,nθ] uses translation t/n and surface C = (n₁ − n₂)/R. Equal ambient index q gives F = −q/C, signed vertex foci −DF and AF. N-BK7 uses the Sellmeier coefficients from the [SCHOTT catalogue record](https://raw.githubusercontent.com/polyanskiy/refractiveindex.info-database/master/database/data/specs/schott/optical/N-BK7.yml) over 400–700 nm. Verified against [SCHOTT](https://us.shop.schott.com/advanced-optics/en/Optical-Glass/SCHOTT-N-BK7/c/glass-SCHOTT%20N-BK7%C2%AE).

Compound editor sorts positions, clips at each clear diameter and uses global image coordinates. First-order conjugates remain predictions when only a few sampled rays survive. Axial parallel input has no defined transverse magnification.

Educational reduced eye in air uses an illustrative resting 60 D at a single plane and a fixed nominal 1/60 m retina. Accommodation and contact correction add power. Diagram heights exaggerated. Magnifier assumes an adjacent eye and 25 cm reference. Normal telescope spacing is the signed sum of focal lengths. Microscope gain combines objective transverse magnification with angular eyepiece gain.

Parallel bundles and wavefronts are idealised. Axial fronts are meridional sections of spheres centred at the object or conjugate, planar at infinity. In uniform air equal phase steps correspond to equal spatial steps. Pulse motion is slowed and uses path length. It ignores material delays at the infinitely thin element.
