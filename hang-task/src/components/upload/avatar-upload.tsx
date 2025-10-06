"use client";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { getCroppedImage, getStaticFilePath } from "@/lib/utils";
import { IconLoader, IconUpload } from "@tabler/icons-react";
import { ChangeEvent, useReducer, useRef, useState } from "react";
import Cropper, { Area } from "react-easy-crop";
import UserAvatar from "@/components/user-avatar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { v4 } from "uuid";
import { useToast } from "@/components/ui/toast";

type State = {
  crop: { x: number; y: number };
  zoom: number;
  open: boolean;
  imagePath?: string;
  croppedAreaPixels: Area | null;
};

type Action =
  | { type: "SET_CROP"; payload: { x: number; y: number } }
  | { type: "SET_ZOOM"; payload: number }
  | { type: "SET_OPEN"; payload: boolean }
  | { type: "SET_IMAGE_PATH"; payload?: string }
  | { type: "SET_CROPPED_AREA_PIXELS"; payload: Area | null }
  | { type: "OPEN_TO_EDIT"; payload: string }
  | { type: "RESET" };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_CROP":
      return { ...state, crop: action.payload };
    case "SET_ZOOM":
      return { ...state, zoom: action.payload };
    case "SET_OPEN":
      return { ...state, open: action.payload };
    case "SET_IMAGE_PATH":
      return { ...state, imagePath: action.payload };
    case "SET_CROPPED_AREA_PIXELS":
      return { ...state, croppedAreaPixels: action.payload };
    case "OPEN_TO_EDIT":
      return { ...state, imagePath: action.payload, open: true };
    case "RESET":
      return {
        crop: { x: 0, y: 0 },
        zoom: 1,
        open: false,
        imagePath: undefined,
        croppedAreaPixels: null,
      };
    default:
      return state;
  }
}

const initialState: State = {
  crop: { x: 0, y: 0 },
  zoom: 1,
  open: false,
  imagePath: undefined,
  croppedAreaPixels: null,
};

interface Props {
  value: string;
  onChange: (path: string) => void;
}

export default function AvatarUpload({ value, onChange }: Props) {
  const { toast } = useToast();

  const [state, dispatch] = useReducer(reducer, initialState);
  const { crop, zoom, open, imagePath, croppedAreaPixels } = state;
  const [isUploading, setIsUploading] = useState(false);

  const inputUploadRef = useRef<HTMLInputElement>(null);

  const onCropComplete = (_croppedArea: Area, croppedAreaPixels: Area) => {
    dispatch({ type: "SET_CROPPED_AREA_PIXELS", payload: croppedAreaPixels });
  };

  const onShowFileExplorer = () => {
    inputUploadRef.current?.click();
  };

  const onChooseFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    dispatch({ type: "OPEN_TO_EDIT", payload: URL.createObjectURL(file) });
  };

  const onSubmit = async () => {
    if (!imagePath || !croppedAreaPixels) return;

    const croppedImage = await getCroppedImage(imagePath, croppedAreaPixels);

    const formData = new FormData();

    formData.append("file", croppedImage, "avatar.jpg");

    setIsUploading(true);

    const response = await fetch("/api/attachments/upload", {
      method: "POST",
      body: formData,
      headers: {
        "x-pointer-key": v4(),
      },
    });

    if (response.ok) {
      const { filePath } = await response.json();

      onChange(filePath);

      onClose();
    } else {
      toast({
        title: "Failed to upload.",
        variant: "destructive",
      });
    }

    setIsUploading(false);
  };

  const onClose = () => {
    dispatch({ type: "RESET" });
  };

  return (
    <Popover open={open} onOpenChange={(value) => value === false && onClose()}>
      <input ref={inputUploadRef} type="file" hidden onChange={onChooseFile} />
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="rounded-full w-48 h-48 cursor-pointer p-0"
              onClick={onShowFileExplorer}
              disabled={isUploading}
            >
              {isUploading ? (
                <IconLoader className="animate-spin repeat-infinite" />
              ) : value ? (
                <UserAvatar
                  name="Avatar"
                  src={getStaticFilePath(value)}
                  className="h-full w-full"
                />
              ) : (
                <IconUpload />
              )}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>Upload new avatar</p>
        </TooltipContent>
      </Tooltip>
      <PopoverContent>
        <div className="h-48 relative mb-2">
          <Cropper
            image={imagePath}
            crop={crop}
            zoom={zoom}
            aspect={1}
            onCropChange={(location) =>
              dispatch({ type: "SET_CROP", payload: location })
            }
            onZoomChange={(zoom) =>
              dispatch({ type: "SET_ZOOM", payload: zoom })
            }
            onCropComplete={onCropComplete}
            classes={{
              containerClassName: "rounded-md",
            }}
          />
        </div>
        <div className="flex items-center gap-x-2 mb-2">
          <span className="text-xs">Zoom</span>
          <Slider
            defaultValue={[zoom]}
            min={1}
            max={3}
            step={0.1}
            aria-labelledby="Zoom"
            onValueChange={(e) => dispatch({ type: "SET_ZOOM", payload: e[0] })}
          />
        </div>
        <Button onClick={onSubmit} className="w-full">
          Choose
        </Button>
      </PopoverContent>
    </Popover>
  );
}
