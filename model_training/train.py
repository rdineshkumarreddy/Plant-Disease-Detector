import os
import tensorflow as tf
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint, ReduceLROnPlateau

# Configuration
DATA_DIR = "dataset/PlantVillage" # Adjust to your dataset path
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 20
NUM_CLASSES = 38 # Default for PlantVillage

def build_model(num_classes):
    print("Building MobileNetV2 Model...")
    # Load MobileNetV2 without top classification layer
    base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(IMG_SIZE[0], IMG_SIZE[1], 3))
    
    # Freeze base model for initial training
    base_model.trainable = False

    # Add custom top layers for PlantVillage classification
    x = base_model.output
    x = GlobalAveragePooling2D()(x)
    x = Dense(256, activation='relu')(x)
    x = Dropout(0.5)(x)
    predictions = Dense(num_classes, activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=predictions)
    
    # Compile the model
    # Categorical cross-entropy loss, Adam optimizer
    model.compile(optimizer=Adam(learning_rate=1e-3),
                  loss='categorical_crossentropy',
                  metrics=['accuracy'])
    return model, base_model

def get_data_generators():
    print("Setting up Data Generators...")
    # Data Augmentation (flip, rotation, zoom, etc.) as requested
    train_datagen = ImageDataGenerator(
        rescale=1./255,
        rotation_range=20,
        width_shift_range=0.2,
        height_shift_range=0.2,
        shear_range=0.2,
        zoom_range=0.2,
        horizontal_flip=True,
        validation_split=0.2 # 80-20 split
    )

    valid_datagen = ImageDataGenerator(
        rescale=1./255,
        validation_split=0.2
    )

    train_generator = train_datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='training'
    )

    validation_generator = valid_datagen.flow_from_directory(
        DATA_DIR,
        target_size=IMG_SIZE,
        batch_size=BATCH_SIZE,
        class_mode='categorical',
        subset='validation'
    )
    
    return train_generator, validation_generator

def train():
    if not os.path.exists(DATA_DIR):
        print(f"Warning: Dataset directory {DATA_DIR} not found. Please download PlantVillage and place it here.")
        # Proceeding to explain structure for hackathon without failing immediately if just generating code
        return
        
    train_generator, validation_generator = get_data_generators()
    num_classes = train_generator.num_classes
    
    model, base_model = build_model(num_classes)

    # Callbacks: Early stopping and check-pointing
    callbacks = [
        EarlyStopping(patience=5, restore_best_weights=True, monitor='val_accuracy'),
        ModelCheckpoint('models/smart_crop_doctor_v1.h5', save_best_only=True, monitor='val_accuracy'),
        ReduceLROnPlateau(monitor='val_loss', factor=0.2, patience=3, min_lr=1e-6)
    ]

    print("Starting Initial Training (Head only)...")
    history = model.fit(
        train_generator,
        epochs=10,
        validation_data=validation_generator,
        callbacks=callbacks
    )

    print("Starting Fine-Tuning...")
    # Unfreeze some top layers of the base model
    base_model.trainable = True
    for layer in base_model.layers[:-20]:
        layer.trainable = False

    # Recompile with lower learning rate for fine tuning
    model.compile(optimizer=Adam(learning_rate=1e-5),
                  loss='categorical_crossentropy',
                  metrics=['accuracy'])

    history_fine = model.fit(
        train_generator,
        epochs=EPOCHS,
        validation_data=validation_generator,
        callbacks=callbacks
    )

    print("Training Complete. Model saved at models/smart_crop_doctor_v1.h5")
    
    # Save class indices
    import json
    with open('models/class_indices.json', 'w') as f:
        json.dump(train_generator.class_indices, f)

if __name__ == "__main__":
    train()
