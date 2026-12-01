from PIL import Image
import sys
src=sys.argv[1]; out=sys.argv[2]
im=Image.open(src).convert('RGB')
C={ # preview coords (864x1728 scale) -> x4
 'st_shore_woman':(470,2,864,250),
 'st_sealink_cleanup':(582,256,864,440),
 'st_skyline_cleanup':(582,446,864,576),
 'st_corporate_bags':(260,502,580,670),
 'st_station_youth':(214,264,580,498),
 'st_school_bags':(2,674,315,840),
 'st_class_drawing':(320,688,640,790),
 'st_scouts':(387,794,575,955),
 'st_wheelchair_cheer':(130,1242,405,1430),
 'st_fire_demo':(620,1270,864,1420),
 'st_pedestrian_kids':(492,1442,864,1728),
 'st_elder_woman':(2,1192,128,1352),
 'st_para_group':(2,1432,488,1728),
 'st_police_session':(432,960,640,1100),
 'st_library_boy':(312,2,468,215),
 'st_plastic_girl':(790,795,864,955),
}
for k,(a,b,c,d) in C.items():
    im.crop((a*4,b*4,c*4,d*4)).save(f'{out}/{k}.png'); print(k,(c-a)*4,(d-b)*4)
