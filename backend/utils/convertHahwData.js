
const convertHahwData = (temperatureArr) => {
    if (!Array.isArray(temperatureArr)) {
        throw new Error('temperature_arr must be an array');
    }

    // Calculate average
    const getAverage = (values) => {
        const numbers = values.map(Number);

        if (numbers.some((value) => !Number.isFinite(value))) {
            return null;
        }

        const total = numbers.reduce((sum, value) => sum + value, 0);
        return Number((total / numbers.length).toFixed(2));
    };

    const getDifference = (left, right) => {
        if (left == null || right == null) return null;

        return Number(
            Math.abs(Number(left) - Number(right)).toFixed(2)
        );
    };

    const axles = temperatureArr.map((row) => {
        if (!Array.isArray(row) || row.length < 21) {
            throw new Error('Invalid axle row data');
        }

        // Support both compact rows and the original 28-column input rows.
        const isOriginalRowFormat = row.length >= 27;
        const leftBrakeStart = isOriginalRowFormat ? 5 : 3;
        const rightBrakeStart = isOriginalRowFormat ? 7 : 5;
        const leftWheelStart = isOriginalRowFormat ? 9 : 7;
        const rightWheelStart = isOriginalRowFormat ? 11 : 9;
        const rightAxleBoxStart = isOriginalRowFormat ? 15 : 11;
        const vehicleNumberIndex = isOriginalRowFormat ? 19 : 13;
        const vehicleTypeIndex = isOriginalRowFormat ? 20 : 14;
        const outputStartIndex = isOriginalRowFormat ? 21 : 15;

        // Left Axle Box: first 2 sensor values
        const leftAxleBox = getAverage(row.slice(1, 3));

        // Left Brake Disc: next 2 values
        const leftBrakeDisc = getAverage(
            row.slice(leftBrakeStart, leftBrakeStart + 2)
        );

        // Right Brake Disc: next 2 values
        const rightBrakeDisc = getAverage(
            row.slice(rightBrakeStart, rightBrakeStart + 2)
        );

        // Left Wheel: next 2 values
        const leftWheel = getAverage(
            row.slice(leftWheelStart, leftWheelStart + 2)
        );

        // Right Wheel: next 2 values
        const rightWheel = getAverage(
            row.slice(rightWheelStart, rightWheelStart + 2)
        );

        // Right Axle Box: bottom 2 sensor values
        const rightAxleBox = getAverage(
            row.slice(rightAxleBoxStart, rightAxleBoxStart + 2)
        );

        const updatedRow = [...row];
        updatedRow[outputStartIndex] = leftAxleBox;
        updatedRow[outputStartIndex + 1] = rightAxleBox;
        updatedRow[outputStartIndex + 2] = leftBrakeDisc;
        updatedRow[outputStartIndex + 3] = rightBrakeDisc;
        updatedRow[outputStartIndex + 4] = leftWheel;
        updatedRow[outputStartIndex + 5] = rightWheel;

        return {
            axleNumber: Number(row[0]),

            temperature: {
                leftAxleBox,
                rightAxleBox,

                axleBoxDifference: getDifference(
                    leftAxleBox,
                    rightAxleBox
                ),

                leftBrakeDisc,
                rightBrakeDisc,

                brakeDiscDifference: getDifference(
                    leftBrakeDisc,
                    rightBrakeDisc
                ),

                leftWheel,
                rightWheel,

                wheelDifference: getDifference(
                    leftWheel,
                    rightWheel
                )
            },

            vehicleNumber: row[vehicleNumberIndex] ?? null,
            vehicleType: row[vehicleTypeIndex] ?? null,
            speed: null,
            rawRow: updatedRow
        };
    });

    return axles;
};

module.exports = convertHahwData;
