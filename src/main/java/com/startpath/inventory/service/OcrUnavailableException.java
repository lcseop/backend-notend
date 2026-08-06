package com.startpath.inventory.service;

public class OcrUnavailableException extends RuntimeException {
    public OcrUnavailableException(String message) { super(message); }
    public OcrUnavailableException(String message, Throwable cause) { super(message, cause); }
}
