set -e
mkdir -p midia/painel
ffmpeg -loglevel error -i midia/B.mp4 -filter_complex "[0:v]split=2[u][ang];[u]crop=74:24:714:588[u1];[ang]crop=404:26:826:622[ang1];[u1]pad=74:26:0:0[u2];[u2][ang1]hstack,tile=3x20:padding=1:color=gray" -fps_mode passthrough -q:v 1 -start_number 0 midia/painel/p%02d.jpg
ffmpeg -v error -i midia/B.mp4 -vf "select='eq(n,15)+eq(n,80)+eq(n,135)+eq(n,190)+eq(n,242)+eq(n,314)+eq(n,368)+eq(n,430)+eq(n,490)+eq(n,525)+eq(n,590)+eq(n,629)+eq(n,681)+eq(n,825)+eq(n,900)+eq(n,951)+eq(n,1000)+eq(n,1050)',crop=290:42:260:24,tile=3x6:padding=1" -frames:v 1 -q:v 1 midia/titulos.jpg
