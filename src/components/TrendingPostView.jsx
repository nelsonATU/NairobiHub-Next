"use client";
import {useEffect} from "react";
import {apiRequest} from "@/lib/api";
export default function TrendingPostView({id}){useEffect(()=>{apiRequest("/v1/trending/"+id+"/view",{method:"POST"}).catch(()=>{});},[id]);return null;}
