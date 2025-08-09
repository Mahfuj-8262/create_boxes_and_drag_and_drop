import { useEffect, useRef, useState } from "react";

type Pills = {
  id: number;
  x: number;
  y: number;
  h: number;
  w: number;
  clr: string;
  z: number;
};

type SelectedArea = {
  x: number;
  y: number;
  h: number;
  w: number;
};

type Points = {
  x: number;
  y: number;
};

export default function App() {
  const [points, setPoints] = useState<Points>({x:0, y:0});
  const container = useRef<HTMLDivElement>(null);
  const [pills, setPills] = useState<Pills[]>([]);
  const [initialPoint, setInitialPoint] = useState<Points>({x: 0, y:0});
  const [draw, setDraw] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [select, setSelect] = useState(false);
  const [selectedArea, setSelectedArea] = useState<SelectedArea>({x: 0, y: 0, h: 0, w: 0});

  const [pillsClicked, setPillsClicked] = useState(false);
  // const [pilldrag, setPillDrag] = useState(false);
  const [offset, setOffset] = useState({x:0 , y:0});
  const [pillid, setPillid] = useState(-1);


  const pillsID = useRef(0);
  const zIdx = useRef(0);

  function getRandomRgb() {
    const r = Math.floor(Math.random()*256);
    const g = Math.floor(Math.random()*256);
    const b = Math.floor(Math.random()*256);
    return `rgb(${r}, ${g}, ${b})`;
  }

  const trackCursorAndDrawing = (cursor: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if(container.current) {
      const containerRect = container.current.getBoundingClientRect();
      const x = cursor.clientX - containerRect.left
      const y = cursor.clientY - containerRect.top
      setPoints ({ x, y });
      if(!pillsClicked) {
        if(draw) {
          setDrawing(true);
        }

        if(select) {
          setSelectedArea({
            x: Math.min(initialPoint.x, x),
            y: Math.min(initialPoint.y, y),
            h: Math.abs(initialPoint.y - y),
            w: Math.abs(initialPoint.x - x)
        });
        }
      }
      if(pillsClicked) {
        // setPillDrag(true);
        const newX = x - offset.x;
        const newY = y - offset.y;

        setPills(prev =>
          prev.map(pill =>
            pill.id === pillid
              ? { ...pill, x: newX, y: newY }
              : pill
          )
        );
      }
    }
  };

  const mouseClick = (cursor: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if(container.current) {
      if(pillsClicked) return;

      setDraw(true);
      //console.log();
      
      const containerRect = container.current.getBoundingClientRect();
      setInitialPoint({ x: cursor.clientX - containerRect.left, y: cursor.clientY - containerRect.top });
      setSelect(true);
      
    }
  };

  const mouseUpDrawEnd = (cursor: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    if(container.current) {
      if(drawing) {
        setDraw(false);
        setDrawing(false);
        setSelect(false);
        setSelectedArea({
            x: 0,
            y: 0,
            h: 0,
            w: 0
        });

        const containerRect = container.current.getBoundingClientRect();
        const x = cursor.clientX - containerRect.left;
        const y = cursor.clientY - containerRect.top;

        const newPill:Pills = {
          id: pillsID.current++,
          x: Math.min(initialPoint.x, x),
          y: Math.min(initialPoint.y, y),
          h: Math.abs(initialPoint.y - y),
          w: Math.abs(initialPoint.x - x),
          clr: getRandomRgb(),
          z: zIdx.current++,
        };
        if(newPill.h>40 && newPill.w>40)
          setPills(prev => [...prev, newPill]);
      }
      setPillid(-1);
      setPillsClicked(false);
    }
  };

  const clickPills = (cursor: React.MouseEvent<HTMLDivElement, MouseEvent>, pillID: number) => {
    cursor.stopPropagation();
    if (!container.current) return;
    const pill = pills.find(p => p.id === pillID);
    if (!pill) return;
    const containerRect = container.current.getBoundingClientRect();
    const mouseX = cursor.clientX - containerRect.left;
    const mouseY = cursor.clientY - containerRect.top;
    
    setPills(prev => {
      const prevZ = pill.z;
      const topZ = prev.length;

      return prev.map(pill_traverse =>
        pill_traverse.id === pillID
          ? { ...pill_traverse, z: topZ }
          : pill_traverse.z > prevZ
            ? { ...pill_traverse, z: pill_traverse.z - 1 }
            : pill_traverse
      );
    });
    setOffset({ x: mouseX - pill.x, y: mouseY - pill.y });
    setPillsClicked(true);
    setSelect(false);
    setDraw(false);
    // console.log(pillsClicked);
    setPillid(pillID);
  };

  useEffect(() => {
  console.log('pillsClicked:', pillsClicked, 'select:', select);
}, [pillsClicked, select]);


  return (
    <>
    <div ref={container} onMouseMove={trackCursorAndDrawing} onMouseDown={mouseClick} onMouseUp={mouseUpDrawEnd} className="w-screen h-screen relative bg-sky-200">
      <div className="pointer-events-none absolute w-full h-[2px] bg-neutral-900 select-none" style={{top: points.y, zIndex: Number.MAX_SAFE_INTEGER}}></div>
      <div className="pointer-events-none absolute h-full w-[2px] bg-neutral-900 select-none" style={{left: points.x, zIndex: Number.MAX_SAFE_INTEGER}}></div>
      
      {selectedArea.w > 0 && selectedArea.h > 0 && (
        <div
          className="absolute"
          style={{
            left: selectedArea.x,
            top: selectedArea.y,
            width: selectedArea.w,
            height: selectedArea.h,
            borderRadius: "20px",
            border: "2px dashed black",
            zIndex: Number.MAX_SAFE_INTEGER-1
          }}
        />
      )}

      {
        pills.map(
          (pill) => (
            <div 
            className="absolute cursor-pointer"
            onMouseDown={(e) => clickPills(e, pill.id)}
            style={{
              left: pill.x,
              top: pill.y,
              width: pill.w,
              height: pill.h,
              background: pill.clr,
              zIndex: pill.z,
              borderRadius: "20px",
              border: "2px solid #222",
              boxShadow: "0 2px 8px #0002"
            }} 
            >
            </div>
          )
        )
      }
    </div>
    </>
  );
}