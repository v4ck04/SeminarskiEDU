function p = psnr_db(x, ref)
% PSNR_DB Vrsni odnos signal-sum u decibelima za slike u opsegu [0,1].
mse = mean((x(:) - ref(:)).^2);
p = 10 * log10(1 / mse);
end
