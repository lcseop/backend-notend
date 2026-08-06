package com.startpath.inventory.service;

import java.awt.image.BufferedImage;

public interface OcrClient {
    String recognize(BufferedImage image);
}
