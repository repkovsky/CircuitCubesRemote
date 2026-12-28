# CircuitCubesRemote

CircuitCubesRemote is [browser application](https://repkovsky.github.io/CircuitCubesRemote) for remote control of [Circuit Cubes](https://circuitcubes.com) Bluetooth Battery Cube and two motors as steering and drive of a vehicle. Additionally, [LEGO 88010 Remote](https://www.lego.com/pl-pl/product/remote-control-88010) can be connected to the application and used as a physical controller. Bluetooth communication is implemented using Web Bluetooth API, with Nordic UART protocol for CircuitCubes and [LEGO Wireless Protocol](https://lego.github.io/lego-ble-wireless-protocol-docs) for LEGO Remote. 

## Configuration

### Conventional Steering

The steering configuration defaults to **Conventional**, which emulates front-wheel, rack-and-pinion style steering.

For the steering and drive motors you can configure separately:
* speed (0-255)
    * for steering motor high speed makes it hard to control position precisely
    * lowering speed reduces torque
    * speeds below 80 may result in no motion at all
* rotation inversion (depending on how the motors and battery were connected, change of direction of rotation may be required)
* choice of channels (A, B, C) for driving motor and steering motor

With _Return to center steering_ enabled, after one of steering buttons is pressed and then released, the steering motor rotates with the same speed in the opposite direction for the configured time interval. If button press time is shorter than configured time, then return time will be similar to the press time. Due to inaccuracies in timing in JavaScript, Bluetooth transmission and in Bluetooth Battery Cube, actual times may differ by approx. ~20ms. Resulting inaccuracy of motor rotation angle increases with rotation speed.

### Differential Steering

In **Differential** steering, separate motors control either side of the vehicle, commonly used in bulldozers and skidsteers. Many Circuit Cubes builds employ differential steering. This steering mode presents the same up, down, left, and right controls as conventional steering. The CircuitCubesRemote translates those commands into the appropriate differential steering commands so that a user can steer intuitively without having to manually control left and right motors. For example, the up and down controls move both motors forwards and backwards, repsectively. The left and right controls move the motors in opposite directions to rotate the vehicle in the specified direction. Left and right commands can be combined with up and down to make steering adjustments while moving forwards and back.

Avaible Configuration:
* Left and right motor designation
* Motor inversion (depending on how the motors and battery were connected, change of direction of rotation may be required)
* Speeds:
    * Drive - motor speed used when driving forwards or back.
    * Rotate - motor speed used when rotating the vehcile to either side by moving tracks in opposite directions.
    * Turn - motor speed used when turning while moving. Should be less than Drive speed or else vehicle will turn in opposite direction.

## Protocol

Bluetooth Battery Cube recognizes commands sent by Nordic UART in format `dNNNc` where:
* `d` - direction of rotation: `+` or `-`
* `NNN` - speed of rotation with leading zeros in range 0-255. Values greater than 255 are not recognized.
* `c` - output channel in Bluetooth Battery Cube: `a`, `b`, `c`

Examples: `+123a`, `-009b`, `+000c` 


## Other open-source Circuit Cubes resources

* C: controlling Circuit Cubes with LEGO Remote using M5Atom as hub https://github.com/asperka/LEGORemoteCircuitCube
* Java: Android train controller app https://github.com/kvp-git/traindriver
* Python: 
    * Beginner friendly code for controlling Circuit Cubes https://github.com/blockninja124/Circuit-Cube-Python
    * Train controller using MQTT protocol https://github.com/dsobotta/mqtt-circuit-cubes