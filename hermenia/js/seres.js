// SERES de Hermenia: ANIMACIÓN POR FOTOGRAMAS impresa en semitono. tools_seres.py despieza cada figura en una
// marioneta, dibuja los fotogramas y exporta hojas tex/sr_<ser>_<anim>.png + tex/seres.json (copiado aquí abajo,
// entre las marcas DATOS, por la propia herramienta). Este módulo las reproduce en carteles que miran a la cámara
// girando solo en Y, sin filtrar (NearestFilter). La deformación en vivo queda en un respiro mínimo.
// Llamar a las fábricas dentro de H.construir.
//
//   H.Seres.crear({ser:'joven'|'anciano'|..., pos:[x,y,z], yaw, alto, semilla, tono})  -> ser
//   H.Seres.joven({pos, yaw, semilla, alto})      = crear({ser:'joven'})   (alto 2,2 m)
//   H.Seres.anciano({pos, yaw, cual, alto})       = crear({ser:'anciano'}) (alto 2,65 m); cual:'b' es el otro
//                                                   anciano, todavía SIN fotogramas (sprite quieto)
//   H.Seres.dado({pos, talla})                    + rodar(desde, hasta, segundos, alTerminar), rodando, cara
//   H.Seres.caida({pos, alto, sprite})            + hablar(si)
//   H.Seres.estatico({sprite:'sr_x', pos, yaw, alto})   cualquier sprite suelto del canal genérico (pedirlo antes
//                                                   con H.Seres.pedir('sr_x'))
// Todo ser: { grupo, pos, alto, voz:{tono}, actualizar(dt,t), animar(nombre | [nombres], {alTerminar, velocidad}),
//             anim (nombre en curso), hablar(silaba), reaccionar('si'|'no'|'duda'|'susto'|'risa'), tropezar(),
//             tropezando, dudar(0..5), duda, consejeros('susurrar'|'pelearse'|'caer_y_volver'|'perseguirse', lado),
//             hombro(lado), cabeza(), mover(x,y,z), quitar(), sombra }
//   - En reposo repite su ciclo y, con pausas irregulares, intercala solo animaciones de "ratos".
//   - Cuando el jugador se acerca a menos de 4,5 m, lo mira (animación de saludo) una vez.
//   - hablar(silaba) lo llama el diálogo en cada sílaba: adelanta un fotograma del ciclo 'hablar'; si dejan de
//     llegar sílabas, vuelve solo al reposo.
//
// ANIMACIONES (fotogramas; * = ciclo)
//   joven:    reposo* 8 · casi_caer 10 · tropezar 14 · saborear 10 · mirar_hombro_i 8 · mirar_hombro_d 8 ·
//             espantar_consejeros 10 · contar_con_los_dedos 10 · hablar* 6 · susto 8 · risa 8
//             reacciones: si=saborear, no=espantar_consejeros, duda=mirar_hombro_i, susto=susto, risa=risa
//   anciano:  reposo* 8 · reir_bajo 8 · mirar_de_arriba_abajo 10 · girarse 10 · alisar_piel 10 · hablar* 6 ·
//             asomarse_al_abismo 12
//             reacciones: si=alisar_piel, no=girarse, duda=mirar_de_arriba_abajo, susto=asomarse_al_abismo, risa=reir_bajo
//   dado:     girar* 12 (icosaedro dibujado en 3D) · botar 10 · pararse 8
//   angel y demonio (consejeros): aleteo* · susurrar* · pelea*
(function () {
  var S = H.Seres = { lista: [], PASO: .1, PX_M: 109 };
  S.datos = /*DATOS*/{"joven":{"anims":{"reposo":{"tex":"sr_joven_reposo","n":8,"cols":3,"celda":[272,259],"ancla":[121.3,254.2],"dur":[0.13,0.13,0.13,0.13,0.13,0.13,0.13,0.13],"ciclo":true,"puntos":{"hombro_i":[[108.0,26.8],[110.4,28.9],[112.3,30.6],[110.6,29.3],[108.4,27.4],[105.5,25.5],[103.6,24.3],[106.0,25.6]],"hombro_d":[[173.6,48.5],[175.5,52.1],[176.9,55.2],[175.8,52.1],[174.0,49.2],[171.6,45.5],[170.1,43.1],[171.9,46.2]],"cabeza":[[149.0,19.8],[150.7,22.8],[151.9,25.3],[151.3,23.0],[150.2,20.5],[147.9,17.6],[145.5,15.6],[147.2,17.9]],"boca":[[159.2,33.2],[161.1,36.0],[162.5,38.3],[161.6,36.3],[160.0,34.2],[157.6,31.4],[155.7,29.0],[157.5,31.3]]}},"casi_caer":{"tex":"sr_joven_casi_caer","n":10,"cols":3,"celda":[350,266],"ancla":[167.6,261.0],"dur":[0.12,0.16,0.07,0.07,0.22,0.1,0.09,0.12,0.12,0.14],"ciclo":false,"puntos":{"hombro_i":[[154.3,33.6],[143.1,34.8],[172.4,38.1],[205.0,53.6],[211.1,58.4],[196.8,47.3],[139.2,28.2],[138.4,32.6],[158.8,35.6],[154.3,33.6]],"hombro_d":[[219.9,55.3],[210.4,50.7],[233.2,70.9],[252.7,103.6],[255.2,111.6],[251.0,90.2],[207.2,40.6],[205.9,47.3],[223.6,59.6],[219.9,55.3]],"cabeza":[[195.3,26.6],[179.1,24.6],[217.1,39.4],[251.1,73.1],[247.4,72.8],[232.1,53.0],[172.2,16.9],[176.8,21.5],[201.7,30.3],[195.3,26.6]],"boca":[[205.6,39.9],[192.5,34.8],[222.8,55.3],[247.5,89.5],[250.8,89.2],[240.9,67.3],[187.0,24.9],[189.2,32.8],[210.5,44.7],[205.6,39.9]]}},"tropezar":{"tex":"sr_joven_tropezar","n":14,"cols":3,"celda":[363,289],"ancla":[155.5,277.0],"dur":[0.12,0.15,0.08,0.07,0.07,0.09,0.34,0.16,0.13,0.11,0.1,0.12,0.12,0.14],"ciclo":false,"puntos":{"hombro_i":[[142.2,49.6],[127.7,35.2],[161.2,53.5],[200.5,76.3],[234.4,147.3],[248.5,242.6],[249.2,250.8],[243.5,205.4],[215.2,139.4],[172.4,76.9],[130.6,29.7],[132.8,47.2],[146.3,52.0],[142.2,49.6]],"hombro_d":[[207.8,71.3],[195.5,49.2],[223.1,84.2],[246.5,128.0],[250.7,214.4],[233.8,304.7],[227.4,312.4],[248.0,274.4],[251.5,198.2],[232.1,111.8],[198.8,41.3],[199.8,64.3],[211.1,76.0],[207.8,71.3]],"cabeza":[[183.2,42.6],[161.7,23.9],[207.6,54.0],[246.8,98.9],[264.6,190.6],[258.9,285.6],[255.6,282.2],[260.4,232.0],[245.7,156.4],[211.5,78.0],[161.8,18.0],[170.7,37.5],[189.2,46.7],[183.2,42.6]],"boca":[[193.5,55.9],[176.1,33.0],[212.6,70.0],[241.5,114.8],[251.7,201.3],[244.0,292.7],[246.1,295.2],[258.5,248.7],[249.6,172.7],[220.3,92.3],[177.3,25.0],[183.1,48.8],[198.0,61.1],[193.5,55.9]]}},"saborear":{"tex":"sr_joven_saborear","n":10,"cols":4,"celda":[273,280],"ancla":[118.0,275.3],"dur":[0.12,0.12,0.16,0.24,0.16,0.24,0.16,0.2,0.12,0.14],"ciclo":false,"puntos":{"hombro_i":[[104.7,47.9],[106.5,51.0],[97.0,40.8],[93.1,37.6],[98.4,38.6],[91.7,37.0],[98.0,39.0],[96.2,40.8],[107.5,49.6],[104.7,47.9]],"hombro_d":[[170.3,69.7],[170.8,76.2],[164.5,55.5],[161.3,48.8],[166.2,52.2],[160.0,47.1],[165.8,52.6],[163.7,55.5],[172.3,73.6],[170.3,69.7]],"cabeza":[[145.7,41.0],[151.1,46.9],[128.8,31.2],[119.9,28.9],[127.0,30.0],[117.0,29.0],[127.3,30.0],[124.1,33.1],[146.2,43.9],[145.7,41.0]],"boca":[[156.0,54.3],[158.6,61.9],[143.8,38.7],[136.4,32.2],[143.0,35.0],[133.7,30.8],[143.2,35.5],[140.3,37.8],[157.4,56.4],[156.0,54.3]]}},"mirar_hombro_i":{"tex":"sr_joven_mirar_hombro_i","n":8,"cols":3,"celda":[258,261],"ancla":[108.6,256.0],"dur":[0.12,0.1,0.08,0.14,0.2,0.3,0.1,0.14],"ciclo":false,"puntos":{"hombro_i":[[95.3,28.7],[96.5,29.1],[93.5,28.1],[92.3,27.8],[92.3,27.8],[91.7,27.7],[94.7,28.5],[95.3,28.7]],"hombro_d":[[160.9,50.4],[161.3,53.1],[160.1,46.4],[159.5,43.7],[159.5,43.7],[159.2,42.4],[160.6,49.0],[160.9,50.4]],"cabeza":[[136.3,21.7],[140.2,24.0],[128.4,19.6],[136.1,18.5],[132.0,18.7],[136.4,16.9],[131.6,20.9],[136.3,21.7]],"boca":[[146.5,35.0],[148.5,38.6],[134.4,31.8],[121.7,27.3],[119.0,29.4],[121.6,24.9],[136.3,33.8],[146.5,35.0]]}},"mirar_hombro_d":{"tex":"sr_joven_mirar_hombro_d","n":8,"cols":3,"celda":[257,257],"ancla":[108.6,252.1],"dur":[0.12,0.1,0.1,0.16,0.2,0.3,0.1,0.14],"ciclo":false,"puntos":{"hombro_i":[[95.3,24.8],[94.1,24.4],[97.0,25.4],[98.2,25.9],[97.6,25.6],[98.8,26.1],[95.3,24.8],[95.3,24.8]],"hombro_d":[[160.9,46.5],[160.4,43.8],[161.4,50.5],[161.7,53.2],[161.5,51.9],[161.7,54.6],[160.9,46.5],[160.9,46.5]],"cabeza":[[136.3,17.8],[131.4,16.1],[148.3,24.9],[155.3,32.5],[153.2,29.3],[157.2,35.8],[133.7,17.7],[136.3,17.8]],"boca":[[146.5,31.1],[143.8,27.4],[152.6,41.2],[154.9,49.3],[154.2,46.0],[155.3,52.5],[145.3,29.9],[146.5,31.1]]}},"espantar_consejeros":{"tex":"sr_joven_espantar_consejeros","n":10,"cols":4,"celda":[283,315],"ancla":[124.0,310.4],"dur":[0.11,0.12,0.08,0.08,0.08,0.08,0.08,0.08,0.1,0.13],"ciclo":false,"puntos":{"hombro_i":[[110.6,83.0],[110.6,85.8],[110.6,87.1],[108.9,86.5],[107.0,86.1],[109.5,86.7],[113.0,87.9],[108.2,86.4],[110.6,84.2],[110.6,83.0]],"hombro_d":[[176.2,104.7],[176.2,107.6],[176.2,108.8],[175.5,104.8],[174.5,100.8],[175.8,106.1],[176.9,114.2],[175.2,103.5],[176.2,105.9],[176.2,104.7]],"cabeza":[[151.6,76.0],[154.2,79.2],[157.4,84.2],[155.4,81.2],[153.3,78.3],[156.1,82.2],[159.9,88.3],[154.7,80.2],[153.3,77.4],[151.6,76.0]],"boca":[[161.9,89.3],[163.0,93.5],[164.2,99.6],[162.9,96.2],[161.6,92.9],[163.4,97.4],[165.5,104.2],[162.5,95.1],[162.6,91.4],[161.9,89.3]]}},"contar_con_los_dedos":{"tex":"sr_joven_contar_con_los_dedos","n":10,"cols":4,"celda":[261,286],"ancla":[108.6,281.3],"dur":[0.12,0.14,0.2,0.16,0.16,0.16,0.16,0.32,0.12,0.14],"ciclo":false,"puntos":{"hombro_i":[[95.3,53.9],[95.3,53.9],[95.3,53.9],[95.3,53.9],[95.3,53.9],[95.3,53.9],[95.3,53.9],[95.3,51.4],[95.3,53.9],[95.3,53.9]],"hombro_d":[[160.9,75.6],[160.9,75.6],[160.9,75.6],[160.9,75.6],[160.9,75.6],[160.9,75.6],[160.9,75.6],[160.9,73.1],[160.9,75.6],[160.9,75.6]],"cabeza":[[136.3,46.9],[138.0,47.1],[133.7,46.8],[135.4,46.8],[133.7,46.8],[135.4,46.8],[133.7,46.8],[131.2,44.5],[135.4,46.8],[136.3,46.9]],"boca":[[146.5,60.2],[147.3,61.1],[145.3,59.0],[146.1,59.8],[145.3,59.0],[146.1,59.8],[145.3,59.0],[144.0,55.4],[146.1,59.8],[146.5,60.2]]}},"hablar":{"tex":"sr_joven_hablar","n":6,"cols":2,"celda":[260,256],"ancla":[110.4,250.9],"dur":[0.1,0.1,0.1,0.1,0.1,0.1],"ciclo":true,"puntos":{"hombro_i":[[97.1,23.5],[97.5,23.9],[97.1,23.5],[96.7,22.9],[97.1,23.5],[97.5,23.9]],"hombro_d":[[162.7,45.3],[163.1,45.7],[162.7,45.3],[162.3,44.6],[162.7,45.3],[163.1,45.7]],"cabeza":[[138.1,16.6],[140.6,17.2],[139.0,16.6],[136.0,15.9],[138.1,16.6],[140.2,17.2]],"boca":[[148.4,29.9],[149.7,31.4],[148.7,30.3],[147.2,28.4],[148.4,29.9],[149.5,31.2]]}},"susto":{"tex":"sr_joven_susto","n":8,"cols":3,"celda":[270,345],"ancla":[121.3,339.7],"dur":[0.08,0.07,0.07,0.3,0.08,0.08,0.14,0.16],"ciclo":false,"puntos":{"hombro_i":[[108.0,112.3],[110.0,124.5],[87.6,86.3],[78.9,76.7],[81.0,78.1],[77.7,75.9],[100.0,109.7],[108.0,112.3]],"hombro_d":[[173.6,134.0],[175.6,145.4],[155.9,96.9],[147.8,82.4],[149.9,83.7],[146.6,81.5],[166.7,128.0],[173.6,134.0]],"cabeza":[[149.0,105.3],[151.0,117.8],[118.6,73.8],[106.2,63.7],[108.3,65.0],[105.0,62.8],[137.2,100.7],[149.0,105.3]],"boca":[[159.2,118.6],[161.3,130.6],[134.1,80.6],[122.7,67.0],[124.8,68.3],[121.5,66.1],[149.8,111.8],[159.2,118.6]]}},"risa":{"tex":"sr_joven_risa","n":8,"cols":3,"celda":[261,266],"ancla":[113.9,260.6],"dur":[0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1],"ciclo":false,"puntos":{"hombro_i":[[100.6,33.2],[95.5,28.2],[98.2,34.0],[93.5,26.7],[98.2,34.4],[93.7,27.7],[100.6,34.4],[100.6,33.2]],"hombro_d":[[166.2,54.9],[162.8,44.1],[164.5,53.4],[161.3,40.3],[164.5,53.9],[161.2,42.4],[166.2,56.1],[166.2,54.9]],"cabeza":[[141.6,26.2],[126.7,19.5],[132.2,26.2],[122.8,17.7],[133.0,26.5],[122.4,19.5],[138.2,27.4],[141.6,26.2]],"boca":[[151.9,39.5],[141.9,26.7],[146.0,35.7],[138.7,23.2],[146.5,36.4],[138.4,24.8],[150.2,39.1],[151.9,39.5]]}}},"alto_px":245,"mira":1,"reposo":["reposo"],"ratos":["saborear","mirar_hombro_i","mirar_hombro_d","contar_con_los_dedos","casi_caer"],"reacciones":{"si":"saborear","no":"espantar_consejeros","duda":"mirar_hombro_i","susto":"susto","risa":"risa"}},"anciano":{"anims":{"reposo":{"tex":"sr_anciano_reposo","n":8,"cols":8,"celda":[69,298],"ancla":[37.6,291.3],"dur":[0.22,0.22,0.22,0.22,0.22,0.22,0.22,0.22],"ciclo":true,"puntos":{"hombro_i":[[17.4,26.0],[16.8,26.6],[16.2,27.2],[16.6,27.6],[17.4,27.0],[18.0,26.4],[18.6,25.8],[18.0,25.4]],"hombro_d":[[51.0,39.0],[50.5,39.3],[50.0,39.6],[50.4,40.2],[51.0,40.0],[51.5,39.7],[52.0,39.4],[51.5,38.7]],"cabeza":[[36.6,7.8],[35.5,8.2],[34.3,8.7],[34.6,9.3],[35.9,8.8],[37.4,8.3],[38.7,7.8],[37.7,7.3]],"boca":[[41.4,22.2],[40.7,22.5],[39.9,22.9],[40.3,23.4],[41.2,23.1],[42.1,22.8],[42.9,22.5],[42.2,21.9]]}},"reir_bajo":{"tex":"sr_anciano_reir_bajo","n":8,"cols":8,"celda":[71,299],"ancla":[38.1,291.7],"dur":[0.14,0.12,0.08,0.08,0.08,0.08,0.12,0.16],"ciclo":false,"puntos":{"hombro_i":[[17.9,26.5],[15.4,26.1],[24.0,27.5],[22.8,24.8],[25.3,27.9],[22.8,24.8],[24.0,27.1],[17.9,26.5]],"hombro_d":[[51.5,39.5],[49.5,37.9],[56.4,43.4],[55.5,40.1],[57.4,44.3],[55.5,40.1],[56.4,42.9],[51.5,39.5]],"cabeza":[[37.1,8.2],[32.2,7.5],[49.2,11.5],[46.6,8.1],[51.1,12.4],[46.2,8.1],[48.8,10.9],[37.1,8.2]],"boca":[[41.9,22.7],[38.7,21.2],[49.6,26.7],[48.0,23.2],[50.9,27.6],[47.9,23.2],[49.5,26.1],[41.9,22.7]]}},"mirar_de_arriba_abajo":{"tex":"sr_anciano_mirar_de_arriba_abajo","n":10,"cols":5,"celda":[73,297],"ancla":[39.5,290.8],"dur":[0.14,0.14,0.32,0.14,0.12,0.12,0.36,0.16,0.14,0.16],"ciclo":false,"puntos":{"hombro_i":[[19.3,25.6],[20.5,25.3],[15.6,26.4],[16.9,26.1],[19.3,25.6],[24.2,24.8],[30.4,24.3],[28.0,24.4],[20.5,25.3],[19.3,25.6]],"hombro_d":[[53.0,38.5],[53.9,38.9],[49.9,37.6],[50.9,37.9],[53.0,38.5],[56.9,40.1],[61.7,42.4],[59.8,41.4],[53.9,38.9],[53.0,38.5]],"cabeza":[[38.5,7.3],[41.9,7.3],[24.6,9.2],[29.1,9.0],[37.8,7.4],[51.9,9.7],[64.8,15.1],[59.6,12.4],[41.6,7.3],[38.5,7.3]],"boca":[[43.3,21.7],[45.2,22.2],[35.4,19.9],[38.5,20.9],[43.1,21.6],[51.5,24.9],[59.4,29.3],[56.3,27.3],[45.1,22.1],[43.3,21.7]]}},"girarse":{"tex":"sr_anciano_girarse","n":10,"cols":5,"celda":[76,298],"ancla":[37.6,291.3],"dur":[0.14,0.1,0.08,0.08,0.1,0.3,0.32,0.09,0.09,0.14],"ciclo":false,"puntos":{"hombro_i":[[17.4,26.0],[22.4,27.0],[31.5,26.0],[43.6,26.0],[53.7,26.0],[57.8,25.1],[60.2,26.5],[45.6,26.0],[29.5,26.0],[17.4,26.0]],"hombro_d":[[51.0,39.0],[47.7,40.0],[41.6,39.0],[33.5,39.0],[26.8,39.0],[24.1,38.1],[26.1,38.3],[32.2,39.0],[43.0,39.0],[51.0,39.0]],"cabeza":[[36.6,7.8],[38.5,8.6],[38.4,7.8],[36.7,7.8],[37.2,7.7],[40.0,7.0],[44.5,8.2],[36.8,7.7],[38.4,7.7],[36.6,7.8]],"boca":[[41.4,22.2],[41.0,23.5],[39.1,22.8],[36.1,22.8],[34.1,22.4],[34.2,21.0],[37.3,21.6],[35.7,22.7],[39.5,22.7],[41.4,22.2]]}},"alisar_piel":{"tex":"sr_anciano_alisar_piel","n":10,"cols":5,"celda":[79,304],"ancla":[47.7,298.0],"dur":[0.12,0.12,0.14,0.12,0.12,0.2,0.1,0.12,0.2,0.16],"ciclo":false,"puntos":{"hombro_i":[[27.5,32.8],[27.5,32.8],[29.9,32.3],[31.2,32.2],[32.4,32.0],[33.6,31.9],[28.7,32.5],[31.2,32.2],[33.6,31.9],[27.5,32.8]],"hombro_d":[[61.1,45.7],[61.1,45.7],[63.1,46.5],[64.1,46.9],[65.1,47.3],[66.0,47.7],[62.1,46.1],[64.1,46.9],[66.0,47.7],[61.1,45.7]],"cabeza":[[46.7,14.5],[46.0,14.6],[53.5,14.9],[55.8,15.2],[58.0,15.6],[60.2,16.1],[51.2,14.6],[55.8,15.2],[60.2,16.1],[46.7,14.5]],"boca":[[51.5,28.9],[51.3,28.8],[55.2,30.0],[56.7,30.4],[58.1,30.8],[59.6,31.3],[53.7,29.6],[56.7,30.4],[59.6,31.3],[51.5,28.9]]}},"hablar":{"tex":"sr_anciano_hablar","n":6,"cols":6,"celda":[71,297],"ancla":[39.0,290.8],"dur":[0.12,0.12,0.12,0.12,0.12,0.12],"ciclo":true,"puntos":{"hombro_i":[[18.8,25.6],[18.8,25.6],[18.8,25.6],[17.6,25.8],[18.8,25.6],[18.8,25.6]],"hombro_d":[[52.5,38.5],[52.5,38.5],[52.5,38.5],[51.5,38.2],[52.5,38.5],[52.5,38.5]],"cabeza":[[38.1,7.3],[39.2,7.2],[38.4,7.3],[35.4,7.3],[38.1,7.3],[38.8,7.2]],"boca":[[42.9,21.7],[43.2,21.9],[43.0,21.8],[41.2,21.4],[42.9,21.7],[43.1,21.8]]}},"asomarse_al_abismo":{"tex":"sr_anciano_asomarse_al_abismo","n":12,"cols":6,"celda":[121,297],"ancla":[44.8,290.8],"dur":[0.14,0.16,0.1,0.1,0.14,0.36,0.2,0.3,0.14,0.12,0.14,0.16],"ciclo":false,"puntos":{"hombro_i":[[24.6,25.6],[16.6,27.0],[43.9,25.3],[64.5,31.9],[78.2,41.6],[76.2,40.2],[82.8,46.1],[77.2,40.9],[50.5,26.6],[15.9,26.4],[22.2,26.1],[24.6,25.6]],"hombro_d":[[58.2,38.5],[51.3,37.0],[73.4,46.1],[85.1,61.5],[91.1,75.3],[90.2,73.4],[92.7,80.8],[90.7,74.4],[76.9,51.2],[50.7,35.8],[56.2,37.9],[58.2,38.5]],"cabeza":[[43.8,7.3],[32.0,7.6],[69.9,12.9],[96.9,33.5],[111.2,55.8],[110.2,54.5],[113.4,60.3],[111.1,57.2],[78.6,18.2],[30.2,7.0],[40.0,7.2],[43.8,7.3]],"boca":[[48.6,21.7],[39.5,20.9],[68.9,28.1],[88.5,46.1],[98.6,64.4],[97.3,62.7],[101.3,69.5],[97.9,64.7],[75.1,33.0],[38.4,19.8],[45.8,21.3],[48.6,21.7]]}}},"alto_px":286,"mira":1,"reposo":["reposo"],"ratos":["mirar_de_arriba_abajo","alisar_piel","reir_bajo"],"reacciones":{"si":"alisar_piel","no":"girarse","duda":"mirar_de_arriba_abajo","susto":"asomarse_al_abismo","risa":"reir_bajo"}},"dado":{"anims":{"girar":{"tex":"sr_dado_girar","n":12,"cols":3,"celda":[116,106],"ancla":[58.0,101.5],"dur":[0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.1],"ciclo":true,"puntos":{}},"botar":{"tex":"sr_dado_botar","n":10,"cols":3,"celda":[116,116],"ancla":[58.0,111.0],"dur":[0.1,0.12,0.06,0.07,0.1,0.07,0.06,0.1,0.09,0.12],"ciclo":false,"puntos":{}},"pararse":{"tex":"sr_dado_pararse","n":8,"cols":3,"celda":[116,107],"ancla":[58.0,101.8],"dur":[0.08,0.08,0.1,0.12,0.14,0.12,0.14,0.5],"ciclo":false,"puntos":{}}},"alto_px":112,"mira":1,"reposo":["girar"],"ratos":["botar","pararse"],"reacciones":{}},"angel":{"anims":{"aleteo":{"tex":"sr_angel_aleteo","n":6,"cols":3,"celda":[66,90],"ancla":[39.5,80.8],"dur":[0.08,0.08,0.08,0.08,0.08,0.08],"ciclo":true,"puntos":{}},"susurrar":{"tex":"sr_angel_susurrar","n":4,"cols":2,"celda":[57,94],"ancla":[23.1,85.8],"dur":[0.12,0.12,0.12,0.12],"ciclo":true,"puntos":{}},"pelea":{"tex":"sr_angel_pelea","n":6,"cols":3,"celda":[86,97],"ancla":[46.9,89.3],"dur":[0.09,0.09,0.09,0.09,0.09,0.09],"ciclo":true,"puntos":{}}},"alto_px":72,"mira":1,"reposo":["aleteo"],"ratos":[],"reacciones":{}},"demonio":{"anims":{"aleteo":{"tex":"sr_demonio_aleteo","n":5,"cols":3,"celda":[68,90],"ancla":[34.3,84.4],"dur":[0.08,0.08,0.08,0.08,0.08],"ciclo":true,"puntos":{}},"susurrar":{"tex":"sr_demonio_susurrar","n":4,"cols":2,"celda":[70,82],"ancla":[50.0,69.3],"dur":[0.12,0.12,0.12,0.12],"ciclo":true,"puntos":{}},"pelea":{"tex":"sr_demonio_pelea","n":6,"cols":3,"celda":[92,93],"ancla":[53.1,83.4],"dur":[0.09,0.09,0.09,0.09,0.09,0.09],"ciclo":true,"puntos":{}}},"alto_px":72,"mira":1,"reposo":["aleteo"],"ratos":[],"reacciones":{}}}/*FIN_DATOS*/;
  S.pedir = function () { H.pedir.apply(H, arguments); };
  S.pedir('sr_sombra', 'sr_anciano_b');
  (function () { var s, a; for (s in S.datos) for (a in S.datos[s].anims) H.pedir(S.datos[s].anims[a].tex); })();
  var SALUDO = { joven: 'mirar_hombro_d', anciano: 'mirar_de_arriba_abajo' };

  // ------------------------------------------------------------------ utilidades
  function azar(semilla) { var a = (semilla | 0) + 0x6D2B79F5; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function suave(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function talla(tex) { var t = H.tex[tex], i = t && t.image; if (t && t.magFilter !== THREE.NearestFilter && tex !== 'sr_sombra') { t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; } return i ? [i.width, i.height] : [64, 64]; }
  var MATS = {};
  function material(tex, extra) { var k = tex + (extra ? JSON.stringify(extra) : ''); if (!MATS[k]) { talla(tex); var p = { corte: .5, plano: true }, q; for (q in extra || {}) p[q] = extra[q]; MATS[k] = H.mat(tex, p); } return MATS[k]; }
  function plano() {                                                                     // cuadrado 0..1 con origen abajo a la izquierda
    var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]), 3));
    G.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); G.setIndex([0, 1, 2, 2, 1, 3]); return H.blanco(G);
  }
  function sombra(padre, rx, rz) {                                                       // óvalo oscuro pegado al suelo
    var m = H.mat('sr_sombra', { plano: true });
    m.fragmentShader = m.fragmentShader.replace('gl_FragColor = vec4(c, 1.)', 'gl_FragColor = vec4(k.rgb * tinte, k.a * brillo * (1. - smoothstep(nCerca, nLejos, vD)))');
    m.transparent = true; m.depthWrite = false; m.uniforms.brillo.value = .75; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2;
    var g = new THREE.PlaneGeometry(2, 2, 4, 4); g.rotateX(-Math.PI / 2);
    var s = H.malla(g, m, padre); s.position.y = .03; s.scale.set(rx, 1, rz); s.renderOrder = 2; s.frustumCulled = false; return s;
  }
  // hoja de fotogramas sobre un plano: poner(anim, f) cambia textura, recorte y tamaño; punto(n) da un punto con nombre
  function Hoja(padre, nombreSer, m, z) {
    var d = S.datos[nombreSer], M = new THREE.Mesh(plano(), material(d.anims[Object.keys(d.anims)[0]].tex)), U = M.geometry.attributes.uv, h = { malla: M, d: d, m: m, anim: null, f: 0, a: null };
    M.frustumCulled = false; M.position.z = z || 0; padre.add(M);
    h.poner = function (anim, f) {
      var a = d.anims[anim]; if (!a) return h; f = ((f % a.n) + a.n) % a.n;
      if (anim !== h.anim) { M.material = material(a.tex); h.T = talla(a.tex); }
      var w = a.celda[0], hh = a.celda[1], W = h.T[0], Hh = h.T[1], c = f % a.cols, r = Math.floor(f / a.cols), u0 = c * w / W, u1 = (c + 1) * w / W, v1 = 1 - r * hh / Hh, v0 = 1 - (r + 1) * hh / Hh;
      U.setXY(0, u0, v0); U.setXY(1, u1, v0); U.setXY(2, u0, v1); U.setXY(3, u1, v1); U.needsUpdate = true;
      h.anim = anim; h.f = f; h.a = a; h.colocar(1, 1, 0, 0); return h;
    };
    h.colocar = function (sx, sy, ox, oy) {                                               // escala alrededor del ancla (los pies) y desplazamiento local
      var a = h.a; M.scale.set(a.celda[0] * m * sx, a.celda[1] * m * sy, 1); M.position.x = -a.ancla[0] * m * sx + ox; M.position.y = -(a.celda[1] - a.ancla[1]) * m * sy + oy;
    };
    h.punto = function (n) { var a = h.a, p = a && a.puntos && a.puntos[n] && a.puntos[n][h.f]; return p ? [(p[0] - a.ancla[0]) * m, (a.ancla[1] - p[1]) * m] : null; };
    return h;
  }
  // base común: grupo de mundo + cartel (gira en Y hacia la cámara y se espeja según hacia dónde mire el ser)
  function ser(o, mira) {
    var e = { pos: (o.pos || [0, 0, 0]).slice(), yaw: o.yaw, grupo: new THREE.Group(), cartel: new THREE.Group(), suelo: new THREE.Group(), espejo: 1, vivo: true, t0: -1 };
    e.grupo.position.set(e.pos[0], e.pos[1], e.pos[2]); e.grupo.add(e.cartel); e.grupo.add(e.suelo); H.escena.add(e.grupo);
    e.encarar = function () {
      var c = H.camara ? H.camara.position : { x: H.s.x, z: H.s.z }, g = e.grupo.position, th = Math.atan2(c.x - g.x, c.z - g.z);
      e.cartel.rotation.y = th; e.suelo.rotation.y = th; e.lejos = Math.hypot(c.x - g.x, c.z - g.z);
      if (e.yaw !== undefined && e.yaw !== null) {                                       // espeja el sprite para que mire hacia su yaw visto desde la cámara
        var d = -Math.sin(e.yaw) * Math.cos(th) + Math.cos(e.yaw) * Math.sin(th);        // (adelante del ser) · (derecha del cartel)
        if (d * mira * e.espejo < -.18) e.espejo = -e.espejo;
      }
      e.cartel.scale.x = e.espejo;
    };
    e.quitar = function () { e.vivo = false; H.escena.remove(e.grupo); };
    e.mover = function (x, y, z) { e.pos[0] = x; e.pos[1] = y; e.pos[2] = z; e.grupo.position.set(x, y, z); };
    S.lista.push(e); return e;
  }
  function registrar(e) { H.cada(function (dt, t) { if (e.vivo) e.actualizar(dt, t); }); return e; }
  function ladoIdx(l) { return l === 'd' || l === 'der' || l === 'derecha' || l === 1 || l === 'demonio' ? 1 : 0; }
  function puntoMundo(e, x, y) { e.grupo.updateMatrixWorld(true); return new THREE.Vector3(x, y, .03).applyMatrix4(e.cartel.matrixWorld); }

  // ------------------------------------------------------------------ consejeros (moral fractal)
  // de cada hombro brota una hilera: ángel, microdemonio, nanoángel... (en el otro: demonio, microángel...). Aletean
  // (hoja 'aleteo'), revolotean alrededor de su sitio, se persiguen, alguno se descuelga y vuelve, susurran, se pelean.
  function consejeros(e, tallaC, R) {
    var filas = [];
    ['i', 'd'].forEach(function (lado, li) {
      var f = { lado: lado, li: li, items: [], visibles: 0, acto: null, prox: 2 + R() * 3 }, x = 0, y = 0, ang = li ? .8 : 2.0, i;
      for (i = 0; i < 5; i++) {
        var angel = (i + li) % 2 === 0, nom = angel ? 'angel' : 'demonio', h = tallaC * Math.pow(.78, i), m = h / S.datos[nom].alto_px, paso = i ? h * .55 : 0;
        x += Math.cos(ang) * paso; y += Math.sin(ang) * paso;
        var G = new THREE.Group(); e.cartel.add(G); G.visible = false; var hj = Hoja(G, nom, m, 0); hj.poner('aleteo', i);
        f.items.push({ g: G, hoja: hj, h: h, x: x, y: y, k: 0, fase: R() * 6.28, f0: Math.floor(R() * 6), z: .03 + i * .004, angel: angel, cara: (li ? -1 : 1) * (angel ? 1 : -1), ox: 0, oy: 0, rot: 0, anim: 'aleteo' });
        x += Math.cos(ang) * h * .25; y += Math.sin(ang) * h * .5; ang += (li ? -1 : 1) * .17;
      }
      filas.push(f);
    });
    var C = {
      filas: filas, nivel: 0, n: 0,
      poner: function (n) { C.nivel = Math.max(0, Math.min(5, n | 0)); },
      actuar: function (nombre, li) { var f = filas[li === undefined ? (R() < .5 ? 0 : 1) : li]; if (f.visibles) f.acto = { n: nombre, t: 0, i: nombre === 'caer_y_volver' ? f.visibles - 1 : Math.floor(R() * Math.max(1, f.visibles - 1)) }; },
      actualizar: function (paso, hombros, cabeza) {                                     // a saltos
        C.n++;
        filas.forEach(function (f) {
          var b = hombros[f.li]; f.visibles = 0;
          if (!f.acto) { f.prox -= paso; if (f.prox <= 0) { f.prox = 2.5 + R() * 4.5; var op = ['caer_y_volver', 'perseguirse', 'susurrar', 'pelearse'], q = op[Math.floor(R() * op.length)]; if (q !== 'pelearse' || C.nivel > 1) C.actuar(q, f.li); } }
          var ac = f.acto; if (ac) { ac.t += paso; if (ac.t > (ac.n === 'susurrar' ? 2.2 : 1.8)) { f.acto = ac = null; } }
          f.items.forEach(function (it, i) {
            var quiere = i < C.nivel && (i === 0 || f.items[i - 1].k > .55) ? 1 : (i >= C.nivel && (i === 4 || f.items[i + 1].k < .3) ? 0 : it.k > .5 ? 1 : 0);
            it.k += (quiere - it.k) * .45; if (Math.abs(quiere - it.k) < .03) it.k = quiere;
            var s = it.k < 1 && quiere ? it.k * (1 + .5 * Math.sin(it.k * Math.PI)) : it.k;
            it.g.visible = s > .04; if (!it.g.visible) return; f.visibles = i + 1;
            var tq = C.n * paso, ox = Math.cos(tq * (1.9 + i * .3) + it.fase) * it.h * .2, oy = Math.sin(tq * (2.6 + i * .4) + it.fase) * it.h * .16, rot = 0, anim = 'aleteo', cara = it.cara;      // revoloteo
            if (ac) {
              var u = ac.t / 1.8;
              if (ac.n === 'perseguirse') { var w = Math.sin(Math.PI * u) * Math.sin(tq * 7 - i * 1.3); ox += w * it.h * .7; oy += Math.cos(tq * 7 - i * 1.3) * it.h * .3 * Math.sin(Math.PI * u); cara = w > 0 ? 1 : -1; }
              else if (ac.n === 'caer_y_volver' && i === ac.i) { var c = u < .35 ? u / .35 : 1 - (u - .35) / .65; oy -= c * c * it.h * 2.6; ox += Math.sin(u * 14) * it.h * .25 * (u > .35 ? 1 : 0); rot = u < .35 ? -c * 1.4 : 0; }
              else if (ac.n === 'susurrar' && i === 0 && cabeza) { var k2 = Math.sin(Math.PI * Math.min(1, ac.t / 2.2)), kk = Math.min(1, k2 * 1.6); ox = (cabeza[0] - b[0] - it.x + (f.li ? .16 : -.16) * e.alto * .5) * kk; oy = (cabeza[1] - b[1] - it.y - it.h * .2) * kk; anim = kk > .7 ? 'susurrar' : 'aleteo'; cara = f.li ? -1 : 1; }
              else if (ac.n === 'pelearse' && (i === ac.i || i === ac.i + 1) && f.visibles >= 0) { var otro = f.items[i === ac.i ? ac.i + 1 : ac.i], k3 = Math.sin(Math.PI * u); if (otro && otro.k > .5) { ox = ((otro.x - it.x) * .42) * k3 + Math.sin(tq * 22 + i) * it.h * .12 * k3; oy = ((otro.y - it.y) * .42) * k3; anim = k3 > .5 ? 'pelea' : 'aleteo'; cara = (otro.x > it.x ? 1 : -1) * (it.angel ? 1 : -1); } }
            }
            it.g.position.set(b[0] + (it.x + ox) * s, b[1] + (it.y + oy) * s, it.z); it.g.scale.set(cara * s, s, 1); it.g.rotation.z = rot;
            it.hoja.poner(anim, C.n + it.f0); it.px = it.g.position.x; it.py = it.g.position.y + it.h * .5 * s;
          });
        });
      },
      ultimo: function (li) { var f = filas[li]; return f.visibles ? f.items[f.visibles - 1] : null; }
    };
    return C;
  }

  // ------------------------------------------------------------------ CREAR: ser animado por fotogramas
  S.crear = function (o) {
    o = o || {};
    if (!o.ser || !S.datos[o.ser]) return S.estatico(o);
    var d = S.datos[o.ser], e = ser(o, d.mira || 1), R = azar(o.semilla === undefined ? 7 : o.semilla), alto = o.alto || d.alto_px / S.PX_M, m = alto / d.alto_px;
    var hoja = Hoja(e.cartel, o.ser, m, 0), reposo = (d.reposo && d.reposo[0]) || Object.keys(d.anims)[0];
    e.ser = o.ser; e.alto = alto; e.hoja = hoja; e.voz = { tono: o.tono || Math.round(150 + R() * 60) }; e.tropezando = false; e.duda = 0; e.anim = reposo;
    var a0 = d.anims[reposo], ancho = a0.celda[0] * m;
    e.sombra = sombra(e.suelo, Math.max(alto * .18, ancho * .42), Math.max(alto * .1, ancho * .2)); if (ancho > alto * .7) e.sombra.position.z = -alto * .12;
    var E = { f: 0, t: 0, cola: [], fin: null, vel: 1, rato: 3 + R() * 5, saludado: false, hablaHasta: -1, resp: R() * 6.28, n: 0 };
    hoja.poner(reposo, Math.floor(R() * a0.n));
    function empezar(nombre, vel) { if (!d.anims[nombre]) return false; e.anim = nombre; E.f = 0; E.t = 0; E.vel = vel || 1; hoja.poner(nombre, 0); e.tropezando = nombre === 'tropezar'; return true; }
    function terminar() { var fin = E.fin; if (E.cola.length) { empezar(E.cola.shift(), E.vel); return; } E.fin = null; empezar(reposo); E.rato = 2.5 + R() * 6; if (fin) fin(e); }
    // animar('x') o animar(['x','y']): interrumpe lo que hubiera; al acabar vuelve al reposo y llama a alTerminar
    e.animar = function (nombre, op) {
      op = op || {}; var lista = (nombre instanceof Array ? nombre.slice() : [nombre]).filter(function (n) { return d.anims[n]; }); if (!lista.length) { if (op.alTerminar) op.alTerminar(e); return e; }
      E.cola = lista; E.fin = op.alTerminar || null; E.hablaHasta = -1; empezar(E.cola.shift(), op.velocidad); return e;
    };
    e.hablar = function () {                                                              // una sílaba = un fotograma del ciclo de hablar
      if (!d.anims.hablar) return e; if (e.anim !== 'hablar') { if (e.anim !== reposo && !d.anims[e.anim].ciclo && E.hablaHasta < 0 && E.f < d.anims[e.anim].n - 1) return e; E.cola = []; E.fin = null; empezar('hablar'); }
      E.f = (E.f + 1 + (R() < .3 ? 1 : 0)) % d.anims.hablar.n; hoja.poner('hablar', E.f); E.hablaHasta = H.t + .42; return e;
    };
    e.reaccionar = function (tipo, op) { var n = d.reacciones && d.reacciones[tipo]; if (tipo === 'duda' && n === 'mirar_hombro_i' && R() < .5) n = 'mirar_hombro_d'; if (tipo === 'duda' && e.dudar) e.dudar(Math.min(5, e.duda + 1)); return n ? e.animar(n, op) : e; };
    e.tropezar = function (op) { return e.animar(d.anims.saborear ? ['tropezar', 'saborear'] : ['tropezar'], op); };
    function pto(n, defx, defy) { var p = hoja.punto(n); return p || [defx * alto, defy * alto]; }
    e.dudar = function (n) { if (!e.con) e.con = consejeros(e, Math.min(.5, alto * .22), R); e.con.poner(n); e.duda = e.con.nivel; return e; };
    e.consejeros = function (nombre, lado) { if (e.con) e.con.actuar(nombre, lado === undefined ? undefined : ladoIdx(lado)); return e; };
    e.hombro = function (lado) { var li = ladoIdx(lado), it = e.con && e.con.ultimo(li); if (it) return puntoMundo(e, it.px, it.py); var h = pto(li ? 'hombro_d' : 'hombro_i', li ? .15 : -.15, .82); return puntoMundo(e, h[0], h[1]); };
    e.cabeza = function () { var h = pto('cabeza', 0, .93); return puntoMundo(e, h[0], h[1]); };
    e.actualizar = function (dt, t) {
      e.encarar(); var a = d.anims[e.anim], avanzo = false;
      if (e.anim === 'hablar' && E.hablaHasta > 0) { if (t > E.hablaHasta) { E.hablaHasta = -1; empezar(reposo); } }
      else {
        E.t += dt * E.vel; var dur = a.dur[E.f] || .1;
        while (E.t >= dur) { E.t -= dur; E.f++; avanzo = true; if (E.f >= a.n) { if (a.ciclo && !E.cola.length && e.anim === reposo) E.f = 0; else if (a.ciclo && e.anim !== reposo && !E.cola.length && !E.fin && E.hablaHasta > 0) E.f = 0; else { terminar(); a = d.anims[e.anim]; break; } } dur = a.dur[E.f] || .1; }
        if (avanzo && e.anim === hoja.anim) hoja.poner(e.anim, E.f);
        if (e.anim === reposo && !E.cola.length) {                                        // variaciones de reposo y saludo al jugador
          if (e.lejos < 4.5 && !E.saludado) { E.saludado = true; if (SALUDO[o.ser] && d.anims[SALUDO[o.ser]]) empezar(SALUDO[o.ser]); }
          else { if (e.lejos > 7) E.saludado = false; E.rato -= dt; if (E.rato <= 0 && d.ratos && d.ratos.length && !o.sinRatos) { E.rato = 4 + R() * 7; empezar(d.ratos[Math.floor(R() * d.ratos.length)]); } }
        }
      }
      var tq = Math.floor(t / S.PASO); if (tq === e.t0) return; e.t0 = tq; E.n++;
      var r = Math.sin(tq * S.PASO * 1.7 + E.resp); hoja.colocar(1 - r * .004, 1 + r * .007, 0, 0);                                   // respiro mínimo en vivo
      if (e.con) e.con.actualizar(S.PASO, [pto('hombro_i', -.15, .82), pto('hombro_d', .15, .82)], pto('cabeza', 0, .93));
    };
    e.encarar();
    return registrar(e);
  };
  S.joven = function (o) { o = o || {}; var e = S.crear({ ser: 'joven', pos: o.pos, yaw: o.yaw, semilla: o.semilla, alto: o.alto || 2.2, sinRatos: o.sinRatos }); e.voz.tono = Math.round(196 + (e.voz.tono - 150) * .66); return e; };
  S.anciano = function (o) {
    o = o || {};
    if (o.cual === 'b') { var b = S.estatico({ sprite: 'sr_anciano_b', pos: o.pos, yaw: o.yaw, alto: o.alto || 2.65 }); b.voz = { tono: 92 }; return b; }
    return S.crear({ ser: 'anciano', pos: o.pos, yaw: o.yaw, semilla: (o.semilla || 3), alto: o.alto || 2.65, tono: 104, sinRatos: o.sinRatos });
  };

  // ------------------------------------------------------------------ ESTÁTICO: un sprite suelto (canal genérico) con un respiro
  S.estatico = function (o) {
    o = o || {}; var tex = o.sprite || (o.sprites && (o.sprites.quieto || o.sprites[Object.keys(o.sprites)[0]])) || 'sr_anciano_b', e = ser(o, o.mira === -1 ? -1 : 1), T = talla(tex), alto = o.alto || (T[1] - 4) / S.PX_M, m = alto / (T[1] - 4);
    var M = new THREE.Mesh(plano(), material(tex)); M.frustumCulled = false; e.cartel.add(M); var w = T[0] * m, h = T[1] * m, fase = Math.random() * 6;
    e.alto = alto; e.voz = { tono: o.tono || 150 }; e.anim = 'quieto'; e.duda = 0; e.tropezando = false; e.sombra = sombra(e.suelo, Math.max(alto * .18, w * .42), Math.max(alto * .1, w * .2));
    e.animar = function (n, op) { if (op && op.alTerminar) op.alTerminar(e); return e; }; e.reaccionar = e.tropezar = e.dudar = e.consejeros = function () { return e; };
    var sacude = 0; e.hablar = function () { sacude = 1; return e; };
    e.hombro = function (lado) { return puntoMundo(e, (ladoIdx(lado) ? .15 : -.15) * alto, alto * .82); }; e.cabeza = function () { return puntoMundo(e, 0, alto * .93); };
    e.actualizar = function (dt, t) { e.encarar(); var tq = Math.floor(t / S.PASO); if (tq === e.t0) return; e.t0 = tq; var r = Math.sin(tq * S.PASO * 1.3 + fase), sy = 1 + r * .006 + sacude * .02; sacude *= .4; M.scale.set(w, h * sy, 1); M.position.set(-w * (o.ancla === undefined ? .5 : o.ancla), -2 * m, 0); };
    e.actualizar(0, 0); return registrar(e);
  };

  // ------------------------------------------------------------------ DADO (randomizador): icosaedro dibujado, 12 fotogramas por vuelta
  S.dado = function (o) {
    o = o || {};
    var d = S.datos.dado, e = ser(o, 1), tl = o.talla || .7, R = azar(o.semilla || 5), alto = tl * 1.45, m = alto / d.alto_px, giro = new THREE.Group(); e.cartel.add(giro);
    var hoja = Hoja(giro, 'dado', m, 0); hoja.poner('girar', 0);
    e.sombra = sombra(e.suelo, tl * .5, tl * .3); e.talla = tl; e.alto = alto; e.rodando = false; e.cara = 1 + Math.floor(R() * 20); e.anim = 'girar'; e.voz = { tono: 880 };
    var rod = null, E = { f: 0, t: 0, rato: 4 + R() * 5, cola: [], fin: null, vel: 1 };
    function empezar(n, vel) { e.anim = n; E.f = 0; E.t = 0; E.vel = vel || 1; hoja.poner(n, 0); }
    e.animar = function (n, op) { op = op || {}; var l = (n instanceof Array ? n.slice() : [n]).filter(function (q) { return d.anims[q]; }); if (!l.length) return e; E.cola = l; E.fin = op.alTerminar || null; empezar(E.cola.shift(), op.velocidad); return e; };
    e.reaccionar = function (tipo) { return e.animar(tipo === 'susto' || tipo === 'risa' ? 'botar' : 'pararse'); }; e.hablar = function () { return e; };
    e.actualizar = function (dt, t) {
      e.encarar(); var lev = tl * .16;
      if (rod) {
        rod.t += dt; var k = Math.min(1, rod.t / rod.dur), av = 1 - (1 - k) * (1 - k);
        e.mover(rod.a[0] + (rod.b[0] - rod.a[0]) * av, rod.a[1] + (rod.b[1] - rod.a[1]) * av, rod.a[2] + (rod.b[2] - rod.a[2]) * av);
        lev = Math.abs(Math.sin(av * Math.PI * rod.botes)) * rod.altura * (1 - k) * (1 - k * .5); E.vel = (1 - k) * 2.6 + .5;      // botes que se apagan, giro que se frena
        if (k >= 1) { var fin = rod.fin; rod = null; e.rodando = false; e.cara = 1 + Math.floor(R() * 20); e.animar('pararse', { alTerminar: function () { if (fin) fin(e.cara); } }); }
      } else if (e.anim === 'girar') { lev = tl * (.16 + .05 * Math.sin(Math.floor(t * 10) * .17)); E.vel = .55; E.rato -= dt; if (E.rato <= 0) { E.rato = 5 + R() * 8; e.animar(R() < .5 ? 'botar' : 'pararse'); } }
      else if (e.anim === 'pararse') lev = tl * .02;
      var a = d.anims[e.anim]; E.t += dt * E.vel; var dur = a.dur[E.f] || .1, cambio = false;
      while (E.t >= dur) { E.t -= dur; E.f++; cambio = true; if (E.f >= a.n) { if (a.ciclo && !E.cola.length) E.f = 0; else if (E.cola.length) { empezar(E.cola.shift()); a = d.anims[e.anim]; } else { var fn = E.fin; E.fin = null; empezar('girar'); a = d.anims.girar; if (fn) fn(e); } } dur = a.dur[E.f] || .1; }
      if (cambio) hoja.poner(e.anim, E.f);
      giro.position.y = Math.round(lev * 40) / 40; var s = 1 / (1 + lev * 1.6); e.sombra.scale.set(tl * .5 * s, 1, tl * .3 * s); e.sombra.material.uniforms.brillo.value = .75 * s;
    };
    e.rodar = function (desde, hasta, segundos, alTerminar) {
      var dd = Math.hypot(hasta[0] - desde[0], hasta[2] - desde[2]);
      rod = { a: desde.slice(), b: hasta.slice(), dur: Math.max(.2, segundos || 1.5), t: 0, fin: alTerminar, botes: Math.max(2, Math.round(dd / 1.1)), altura: Math.min(.7, .25 + dd * .08) };
      E.cola = []; E.fin = null; empezar('girar', 2.6); e.rodando = true; e.mover(desde[0], desde[1], desde[2]); return e;
    };
    e.encarar();
    return registrar(e);
  };

  // ------------------------------------------------------------------ CAÍDA (presencia vertical pálida)
  // Un sprite estirado hasta la altura de la caída: la cabeza conserva su proporción, el cuerpo se alarga.
  S.caida = function (o) {
    o = o || {};
    var e = ser(o, 1), alto = o.alto || 9, tex = o.sprite || 'sr_anciano_b', ancho = o.ancho || Math.min(1.5, .7 + alto * .05), ny = 18, nx = 3, R = azar(o.semilla || 13), fase = R() * 6.28;
    var mat = H.mat(tex, { corte: .5, plano: true, tinte: [1.1, 1.12, 1.1], brillo: 1.2 }), T = talla(tex), W = T[0], Hh = T[1];
    var n = (nx + 1) * (ny + 1), P = new Float32Array(n * 3), U = new Float32Array(n * 2), I = [], i, j, k = 0, cab = Math.min(alto * .3, 1.5);
    for (j = 0; j <= ny; j++) for (i = 0; i <= nx; i++, k++) {
      var g = j / ny, y = alto * (1 - g), v = y > alto - cab ? (alto - y) / cab * .3 : .3 + (1 - .3) * (1 - y / (alto - cab));   // v: 0 arriba (cabeza) .. 1 pies
      P[k * 3] = (i / nx - .5) * ancho * (.75 + .25 * suave(0, .4, g)); P[k * 3 + 1] = y; U[k * 2] = (2 + i / nx * (W - 4)) / W; U[k * 2 + 1] = 1 - (2 + v * (Hh - 4)) / Hh;
    }
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) { var a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, dd = c + 1; I.push(a, c, b, b, c, dd); }
    var G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('uv', new THREE.BufferAttribute(U, 2)); G.setIndex(I); H.blanco(G);
    var M = new THREE.Mesh(G, mat); M.frustumCulled = false; e.cartel.add(M); var base = new Float32Array(P), habla = 0; e.alto = alto; e.voz = { tono: 62 };
    e.sombra = sombra(e.suelo, ancho * .6, ancho * .3);
    e.hablar = function (si) { habla = si === false || si === 0 ? 0 : 1; return e; };
    e.actualizar = function (dt, t) {
      e.encarar(); var tq = Math.floor(t / (S.PASO * 1.5)) * S.PASO * 1.5; if (tq === e.t0) return; e.t0 = tq; var p = G.attributes.position.array, q;
      for (q = 0; q < n; q++) { var y = base[q * 3 + 1], h = y / alto, on = Math.sin(y * .9 - tq * 1.1 + fase) * .07 * (.3 + h) + Math.sin(y * 2.3 + tq * 2.4) * .025 * (1 + habla * 2.5);
        p[q * 3] = base[q * 3] * (1 + habla * .12 * Math.sin(tq * 9 + y)) + on * Math.min(1, y); }
      G.attributes.position.needsUpdate = true; mat.uniforms.brillo.value = 1.2 + .1 * Math.sin(tq * .8) + habla * .25;
    };
    e.encarar();
    return registrar(e);
  };
})();
