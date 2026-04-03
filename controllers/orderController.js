import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { getIO } from '../sockets/index.js';

function generateOrderId() {
  const now = new Date();
  return `ORD-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${now.getTime().toString().slice(-6)}`;
}

export async function createOrder(req, res, next) {
  try {
    const { customerName, phone, address, city, state, pincode, items: bodyItems } = req.body;
    if (!customerName || !phone || !address || !city || !state || !pincode) {
      return res.status(400).json({ message: 'All address fields are required' });
    }

    let products;
    let cartToClear = null;

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (cart && cart.items.length > 0) {
      products = cart.items.map((item) => ({
        productId: item.productId._id,
        name: item.productId.name,
        quantity: item.quantity,
        price: item.productId.price,
      }));
      cartToClear = cart;
    } else if (Array.isArray(bodyItems) && bodyItems.length > 0) {
      // Use cart items from request body (e.g. from frontend state when DB cart was empty)
      const isValidObjectId = (id) => /^[a-fA-F0-9]{24}$/.test(String(id));
      products = [];
      const productIdsToLookup = bodyItems
        .map((i) => i.productId)
        .filter(Boolean)
        .filter(isValidObjectId);
      let productMap = {};
      if (productIdsToLookup.length > 0) {
        const productsFromDb = await Product.find({ _id: { $in: productIdsToLookup } }).lean();
        productMap = Object.fromEntries(productsFromDb.map((p) => [p._id.toString(), p]));
      }
      for (const item of bodyItems) {
        const qty = Math.max(1, Number(item.quantity) || 1);
        const id = item.productId != null ? String(item.productId) : null;
        if (id && isValidObjectId(id) && productMap[id]) {
          const product = productMap[id];
          products.push({
            productId: product._id,
            name: product.name,
            quantity: qty,
            price: product.price,
          });
        } else if (item.name != null && typeof item.price === 'number' && item.price >= 0) {
          // From frontend/mock cart (e.g. productId "1" from mock data) – use sent name/price
          products.push({
            productId: null,
            name: String(item.name),
            quantity: qty,
            price: Number(item.price),
          });
        } else {
          return res.status(400).json({ message: 'Each cart item must have productId (valid ID) or name and price.' });
        }
      }
    } else {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    const totalAmount = products.reduce((sum, p) => sum + p.price * p.quantity, 0);

    const order = await Order.create({
      orderId: generateOrderId(),
      userId: req.user._id,
      customerName,
      phone,
      address,
      city,
      state,
      pincode,
      products,
      totalAmount,
      paymentMethod: 'Cash on Delivery',
      paymentStatus: 'Pending',
      orderStatus: 'Pending',
    });

    if (cartToClear) {
      await Cart.deleteOne({ _id: cartToClear._id });
    }

    const io = getIO();
    // Notify admins about new order
    io.to('admins').emit('newOrder', order);
    // Notify the user about their new order
    io.to(`user:${req.user._id.toString()}`).emit('newOrder', order);

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

export async function getUserOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

export async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findOne({ _id: req.params.id, userId: req.user._id });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (['Delivered', 'Cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({ message: 'Order cannot be cancelled' });
    }

    order.orderStatus = 'Cancelled';
    await order.save();

    const io = getIO();
    // Notify admins and user about cancelled order
    io.to('admins').emit('orderUpdated', order);
    io.to(`user:${order.userId.toString()}`).emit('orderUpdated', order);

    res.json(order);
  } catch (err) {
    next(err);
  }
}

export async function adminGetOrders(_req, res, next) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

export async function adminUpdateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (
      ![
        'Pending',
        'Packed',
        'Shipped',
        'Out for Delivery',
        'Delivered',
        'Cancelled',
      ].includes(status)
    ) {
      return res.status(400).json({ message: 'Invalid status value' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = status;
    if (status === 'Delivered') {
      order.paymentStatus = 'Paid';
    }

    await order.save();

    const io = getIO();
    // Notify admins and user about order update
    io.to('admins').emit('orderUpdated', order);
    io.to(`user:${order.userId.toString()}`).emit('orderUpdated', order);

    res.json(order);
  } catch (err) {
    next(err);
  }
}
