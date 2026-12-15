function s = ssim_mera(x, ref)
% SSIM_MERA Indeks strukturne slicnosti (Wang i sar., 2004) sa Gausovim
% prozorom 11x11, sigma = 1.5, za slike u opsegu [0,1].
x = min(max(x, 0), 1);
w = fspecial('gaussian', 11, 1.5);
C1 = (0.01)^2;  C2 = (0.03)^2;
mx = imfilter(x, w, 'replicate');    my = imfilter(ref, w, 'replicate');
sxx = imfilter(x.^2, w, 'replicate') - mx.^2;
syy = imfilter(ref.^2, w, 'replicate') - my.^2;
sxy = imfilter(x.*ref, w, 'replicate') - mx.*my;
mapa = ((2*mx.*my + C1) .* (2*sxy + C2)) ./ ...
       ((mx.^2 + my.^2 + C1) .* (sxx + syy + C2));
s = mean(mapa(:));
end
