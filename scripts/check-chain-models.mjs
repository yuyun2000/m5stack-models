import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { loadGroveModule, loadModel } from '../src/loaders.js';

function position(object) {
  return object.getWorldPosition(new THREE.Vector3());
}

function pressMoves(button) {
  const start = position(button.cap);
  button.press('test');
  for (let i = 0; i < 60; i++) button.update(1 / 60);
  assert.ok(Math.abs(position(button.cap).distanceTo(start) - button.travel) < 1e-6);
  button.cancel('test');
  for (let i = 0; i < 60; i++) button.update(1 / 60);
  assert.ok(position(button.cap).distanceTo(start) < 1e-6);
}

function expectPorts(model, expected) {
  assert.deepEqual(model.list('port').map(port => port.id).sort(), expected);
}

export async function checkChainCaptain() {
  const captain = await loadModel('chain-captain');
  try {
    expectPorts(captain, ['chain', 'ext-15p', 'grove', 'usb']);
    const keys = [['a', 18.5, 7], ['b', -18.5, -7], ['c', 18.5, -7], ['power', -18.5, 7]];
    const fixed = position(captain.parts.front);
    for (const [id, x, y] of keys) {
      const key = captain.button(id);
      captain.root.updateMatrixWorld(true);
      const ray = new THREE.Raycaster(new THREE.Vector3(x, y, 30), new THREE.Vector3(0, 0, -1));
      assert.equal(ray.intersectObject(captain.root, true)[0].object, captain.parts[id]);
      pressMoves(key);
      assert.equal(position(captain.parts.front).distanceTo(fixed), 0);
    }
    const lcd = captain.get('lcd');
    assert.deepEqual([lcd.width, lcd.height], [240, 240]);
    lcd.writeRGB565(new Uint16Array(240 * 240).fill(0xf800));
    assert.deepEqual([...lcd.buffer.slice(0, 4)], [255, 0, 0, 255]);
    for (const id of ['rgb', 'charging', 'status']) {
      const led = captain.led(id);
      led.set({ brightness: 0.6 });
      assert.equal(led.brightness, 0.6);
    }
    const cadFaces = Object.values(captain.parts).reduce((sum, mesh) => sum + mesh.geometry.index.count / 3, 0);
    assert.equal(cadFaces, 16400);
    return { status: 'pass', keys: keys.length, cadFaces, pixels: 57600, leds: 3, ports: 4 };
  } finally { captain.dispose(); }
}

export async function checkChainUnits() {
  const captain = await loadModel('chain-captain');
  const units = [];
  try {
    for (const id of ['encoder', 'joystick', 'key', 'angle', 'tof']) {
      const catalogId = 'chain-' + id;
      const unit = await loadModel(catalogId);
      units.push(unit);
      expectPorts(unit, ['grove', 'out']);
      const press = unit.list('button').find(component => component.id === 'press');
      if (press) pressMoves(press);
      for (const led of unit.list('led')) {
        led.set({ color: '#ff2200', brightness: 0.75 });
        assert.equal(led.brightness, 0.75);
      }
      const joint = unit.list('joint').find(component => component.id === 'rotation');
      if (joint) {
        const before = joint.object3d.quaternion.clone();
        joint.setAngle(90);
        assert.ok(Math.abs(joint.object3d.quaternion.angleTo(before) - Math.PI / 2) < 1e-6);
        if (id === 'angle') assert.throws(() => joint.setAngle(141), RangeError);
      }
      if (id === 'joystick') {
        const stick = unit.get('stick');
        stick.move('test', 10, -7);
        assert.notEqual(stick.object3d.rotation.x, 0);
        stick.release('test', true);
        stick.update(0.2);
        assert.equal(stick.object3d.rotation.x, 0);
      }
      const accessory = await loadGroveModule(catalogId);
      const port = captain.port('chain');
      try {
        port.attach(accessory);
        assert.equal(port.module, accessory);
        const plug = accessory.cable.sourcePlug;
        assert.ok(plug?.isObject3D);
      } finally {
        port.detach();
        accessory.dispose();
      }
    }
    return { status: 'pass', products: units.length, cableAttachments: units.length };
  } finally {
    for (const unit of units) unit.dispose();
    captain.dispose();
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const noop = () => {};
  globalThis.document = { createElement: () => ({
    getContext: () => ({ createRadialGradient: () => ({ addColorStop: noop }), fillRect: noop }),
  }) };
  console.log('PASS Chain Captain', await checkChainCaptain());
  console.log('PASS Chain accessories', await checkChainUnits());
}
