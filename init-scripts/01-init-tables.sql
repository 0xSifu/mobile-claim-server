-- Create tables for face recognition API

-- Members table with image field for face recognition
CREATE TABLE members (
    member_id SERIAL PRIMARY KEY,
    nama_member VARCHAR(100),
    gender VARCHAR(1) CHECK (gender IN ('M', 'F')),
    dob DATE,
    tinggi_cm FLOAT,
    berat_kg FLOAT,
    smoker BOOLEAN DEFAULT FALSE,
    alcoholic BOOLEAN DEFAULT FALSE,
    image_url VARCHAR(255),
    face_embedding JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Medical records table
CREATE TABLE medical_records (
    record_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL,
    sistolik INT NOT NULL,
    diastolik INT NOT NULL,
    disease TEXT,
    medicine TEXT,
    record_date DATE NOT NULL DEFAULT CURRENT_DATE,
    FOREIGN KEY (member_id) REFERENCES members(member_id)
);

-- BMI status reference table
CREATE TABLE bmi_status (
    status_id SERIAL PRIMARY KEY,
    min_bmi FLOAT NOT NULL,
    max_bmi FLOAT NOT NULL,
    kategori VARCHAR(50) NOT NULL DEFAULT 'Unknown',
    risiko VARCHAR(100)
);

-- Blood pressure status reference table
CREATE TABLE blood_pressure_status (
    status_id SERIAL PRIMARY KEY,
    min_sistolik INT NOT NULL,
    max_sistolik INT NOT NULL,
    min_diastolik INT NOT NULL,
    max_diastolik INT NOT NULL,
    kategori VARCHAR(50) NOT NULL
);

-- Insurance evaluation table
CREATE TABLE insurance_evaluation (
    eval_id SERIAL PRIMARY KEY,
    member_id INT NOT NULL,
    evaluation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    bmi_kategori VARCHAR(50),
    bp_kategori VARCHAR(50),
    kelayakan VARCHAR(10) CHECK (kelayakan IN ('Layak', 'Loading', 'Postpone')),
    catatan TEXT,
    FOREIGN KEY (member_id) REFERENCES members(member_id)
);

-- Insert some initial data into reference tables
INSERT INTO bmi_status (min_bmi, max_bmi, kategori, risiko) VALUES
(0, 18.5, 'Underweight', 'Malnutrition risk'),
(18.5, 24.9, 'Normal weight', 'Low risk'),
(25, 29.9, 'Overweight', 'Enhanced risk'),
(30, 34.9, 'Moderately obese', 'Medium risk'),
(35, 39.9, 'Severely obese', 'High risk'),
(40, 999, 'Very severely obese', 'Very high risk');

INSERT INTO blood_pressure_status (min_sistolik, max_sistolik, min_diastolik, max_diastolik, kategori) VALUES
(0, 120, 0, 80, 'Normal'),
(120, 129, 0, 80, 'Elevated'),
(130, 139, 80, 89, 'Hypertension Stage 1'),
(140, 180, 90, 120, 'Hypertension Stage 2'),
(180, 999, 120, 999, 'Hypertensive Crisis');
