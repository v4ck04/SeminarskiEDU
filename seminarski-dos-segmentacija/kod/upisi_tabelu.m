function upisi_tabelu(ime, M)
% UPISI_TABELU Upisuje numericku matricu u tekstualni fajl (folder rezultati).
if ~exist('rezultati', 'dir'), mkdir('rezultati'); end
fid = fopen(fullfile('rezultati', ime), 'w');
for i = 1:size(M, 1)
    fprintf(fid, '%.8g ', M(i, :));
    fprintf(fid, '\n');
end
fclose(fid);
end
